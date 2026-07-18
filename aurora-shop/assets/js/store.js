/* ============================================================
   AURORA — Application store
   Cart · Wishlist · Auth · Orders · Recently viewed · Theme
   Persisted to localStorage, with a tiny pub/sub layer.
   ============================================================ */
(function (global) {
  "use strict";

  const DATA = global.AURORA_DATA;
  const CFG = DATA.config;
  const KEY = "aurora:v1";

  const DEFAULT_STATE = {
    theme: null,           // "light" | "dark" | null (follow system)
    cart: [],              // { id, qty, color, size }
    wishlist: [],          // product ids
    recent: [],            // product ids, most recent first
    orders: [],
    user: null,            // { name, email, phone }
    addresses: [],
    coupon: null,          // { code, ...rule }
    shipping: "standard",  // "standard" | "express"
    settings: {
      emailOffers: true,
      orderUpdates: true,
      smsAlerts: false,
      newsletter: false,
    },
  };

  /* ---------- Persistence ---------- */
  let memoryFallback = null;

  function read() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
      const parsed = JSON.parse(raw);
      return Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), parsed);
    } catch (e) {
      return memoryFallback || JSON.parse(JSON.stringify(DEFAULT_STATE));
    }
  }

  function write(next) {
    state = next;
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      memoryFallback = state; // private mode / quota — degrade gracefully
    }
    emit();
  }

  let state = read();

  /* ---------- Pub/sub ---------- */
  const listeners = new Set();
  function subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); }
  function emit() {
    listeners.forEach((fn) => { try { fn(state); } catch (e) { /* noop */ } });
    document.dispatchEvent(new CustomEvent("aurora:change", { detail: state }));
  }

  /* sync across browser tabs */
  window.addEventListener("storage", (e) => {
    if (e.key === KEY) { state = read(); emit(); }
  });

  /* ---------- Catalogue lookups ---------- */
  const byId = new Map(DATA.products.map((p) => [p.id, p]));
  const bySlug = new Map(DATA.products.map((p) => [p.slug, p]));

  const getProduct = (id) => byId.get(Number(id)) || null;
  const getBySlug = (slug) => bySlug.get(slug) || null;

  /* ---------- Theme ---------- */
  function systemTheme() {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function activeTheme() { return state.theme || systemTheme(); }
  function applyTheme() {
    document.documentElement.setAttribute("data-theme", activeTheme());
  }
  function toggleTheme() {
    write(Object.assign({}, state, { theme: activeTheme() === "dark" ? "light" : "dark" }));
    applyTheme();
    return activeTheme();
  }

  /* ---------- Cart ---------- */
  function cartKey(item) {
    return [item.id, item.color || "", item.size || ""].join("::");
  }

  function addToCart(id, opts) {
    const product = getProduct(id);
    if (!product) return { ok: false, message: "Product not found." };
    if (!product.inStock) return { ok: false, message: "This item is out of stock." };

    const o = opts || {};
    const qty = Math.max(1, parseInt(o.qty, 10) || 1);
    const entry = {
      id: product.id,
      qty,
      color: o.color || (product.colors[0] || null),
      size: o.size || (product.sizes[0] || null),
    };

    const cart = state.cart.slice();
    const idx = cart.findIndex((c) => cartKey(c) === cartKey(entry));
    if (idx > -1) {
      const nextQty = Math.min(product.stock, cart[idx].qty + qty);
      if (nextQty === cart[idx].qty) {
        return { ok: false, message: "Only " + product.stock + " left in stock." };
      }
      cart[idx] = Object.assign({}, cart[idx], { qty: nextQty });
    } else {
      cart.push(entry);
    }
    write(Object.assign({}, state, { cart }));
    return { ok: true, message: product.title + " added to cart." };
  }

  function updateQty(key, qty) {
    const cart = state.cart.slice();
    const idx = cart.findIndex((c) => cartKey(c) === key);
    if (idx < 0) return;
    const product = getProduct(cart[idx].id);
    const max = product ? product.stock : 99;
    const next = Math.max(0, Math.min(max, parseInt(qty, 10) || 0));
    if (next === 0) cart.splice(idx, 1);
    else cart[idx] = Object.assign({}, cart[idx], { qty: next });
    write(Object.assign({}, state, { cart }));
  }

  function removeFromCart(key) {
    const cart = state.cart.filter((c) => cartKey(c) !== key);
    write(Object.assign({}, state, { cart }));
  }

  function clearCart() { write(Object.assign({}, state, { cart: [], coupon: null })); }

  function cartLines() {
    return state.cart
      .map((line) => {
        const product = getProduct(line.id);
        if (!product) return null;
        return Object.assign({}, line, {
          key: cartKey(line),
          product,
          lineTotal: product.price * line.qty,
        });
      })
      .filter(Boolean);
  }

  const cartCount = () => state.cart.reduce((n, c) => n + c.qty, 0);

  /* ---------- Coupons ---------- */
  function applyCoupon(code) {
    const key = String(code || "").trim().toUpperCase();
    const rule = DATA.coupons[key];
    if (!rule) return { ok: false, message: "That coupon code isn't valid." };
    const sub = totals().subtotal;
    if (sub < rule.min) {
      return { ok: false, message: "Add " + Math.round(rule.min - sub) + " more to use this code." };
    }
    write(Object.assign({}, state, { coupon: Object.assign({ code: key }, rule) }));
    return { ok: true, message: rule.label + " applied." };
  }
  function removeCoupon() { write(Object.assign({}, state, { coupon: null })); }

  /* ---------- Shipping ---------- */
  function setShipping(mode) {
    write(Object.assign({}, state, { shipping: mode === "express" ? "express" : "standard" }));
  }

  /* ---------- Totals ---------- */
  function totals() {
    const lines = cartLines();
    const subtotal = lines.reduce((n, l) => n + l.lineTotal, 0);
    const mrpTotal = lines.reduce((n, l) => n + l.product.mrp * l.qty, 0);
    const savings = mrpTotal - subtotal;

    let discount = 0;
    let freeShip = false;
    if (state.coupon) {
      if (state.coupon.type === "percent") discount = Math.round((subtotal * state.coupon.value) / 100);
      else if (state.coupon.type === "flat") discount = Math.min(state.coupon.value, subtotal);
      else if (state.coupon.type === "ship") freeShip = true;
    }

    const taxable = Math.max(0, subtotal - discount);
    let shipping = 0;
    if (lines.length) {
      if (state.shipping === "express") shipping = CFG.expressFee;
      else shipping = taxable >= CFG.freeShippingThreshold ? 0 : CFG.shippingFee;
      if (freeShip) shipping = 0;
    }

    const tax = Math.round(taxable * CFG.taxRate);
    const total = taxable + shipping + tax;

    return {
      lines, count: cartCount(), subtotal, mrpTotal, savings,
      discount, shipping, tax, total, freeShip,
      toFreeShipping: Math.max(0, CFG.freeShippingThreshold - taxable),
    };
  }

  /* ---------- Wishlist ---------- */
  const inWishlist = (id) => state.wishlist.indexOf(Number(id)) > -1;

  function toggleWishlist(id) {
    const pid = Number(id);
    const list = state.wishlist.slice();
    const idx = list.indexOf(pid);
    let added;
    if (idx > -1) { list.splice(idx, 1); added = false; }
    else { list.unshift(pid); added = true; }
    write(Object.assign({}, state, { wishlist: list }));
    const product = getProduct(pid);
    return {
      added,
      message: added
        ? (product ? product.title + " saved to wishlist." : "Saved to wishlist.")
        : "Removed from wishlist.",
    };
  }

  const wishlistProducts = () => state.wishlist.map(getProduct).filter(Boolean);

  /* ---------- Recently viewed ---------- */
  function trackView(id) {
    const pid = Number(id);
    if (!getProduct(pid)) return;
    const recent = state.recent.filter((r) => r !== pid);
    recent.unshift(pid);
    write(Object.assign({}, state, { recent: recent.slice(0, 12) }));
  }
  const recentProducts = (excludeId) =>
    state.recent.filter((id) => id !== Number(excludeId)).map(getProduct).filter(Boolean);

  /* ---------- Related products ---------- */
  function relatedProducts(product, limit) {
    if (!product) return [];
    const same = DATA.products.filter((p) => p.id !== product.id && p.category === product.category);
    const others = DATA.products.filter((p) => p.id !== product.id && p.category !== product.category);
    same.sort((a, b) => Math.abs(a.price - product.price) - Math.abs(b.price - product.price));
    others.sort((a, b) => b.rating - a.rating);
    return same.concat(others).slice(0, limit || 4);
  }

  /* ---------- Auth (client-side demo only) ---------- */
  function register(payload) {
    const user = {
      name: payload.name,
      email: String(payload.email).toLowerCase(),
      phone: payload.phone || "",
      joined: new Date().toISOString(),
    };
    write(Object.assign({}, state, { user }));
    return user;
  }

  function login(email, _password) {
    const existing = state.user && state.user.email === String(email).toLowerCase() ? state.user : null;
    const user = existing || {
      name: String(email).split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, (m) => m.toUpperCase()),
      email: String(email).toLowerCase(),
      phone: "",
      joined: new Date().toISOString(),
    };
    write(Object.assign({}, state, { user }));
    return user;
  }

  function logout() { write(Object.assign({}, state, { user: null })); }
  const isLoggedIn = () => !!state.user;
  const initials = (name) =>
    String(name || "Guest").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

  /* ---------- Addresses ---------- */
  function saveAddress(addr) {
    const list = state.addresses.slice();
    const entry = Object.assign({ id: "ad" + Date.now() }, addr);
    if (entry.isDefault) list.forEach((a) => { a.isDefault = false; });
    if (!list.length) entry.isDefault = true;
    const idx = list.findIndex((a) => a.id === entry.id);
    if (idx > -1) list[idx] = entry; else list.push(entry);
    write(Object.assign({}, state, { addresses: list }));
    return entry;
  }
  function removeAddress(id) {
    write(Object.assign({}, state, { addresses: state.addresses.filter((a) => a.id !== id) }));
  }
  function setDefaultAddress(id) {
    const list = state.addresses.map((a) => Object.assign({}, a, { isDefault: a.id === id }));
    write(Object.assign({}, state, { addresses: list }));
  }

  /* ---------- Orders ---------- */
  function placeOrder(details) {
    const t = totals();
    if (!t.lines.length) return null;

    const order = {
      id: "AUR-" + Date.now().toString(36).toUpperCase().slice(-6) +
          "-" + Math.floor(Math.random() * 900 + 100),
      placedAt: new Date().toISOString(),
      status: "confirmed",
      items: t.lines.map((l) => ({
        id: l.product.id, title: l.product.title, slug: l.product.slug,
        thumb: l.product.thumb, fallback: l.product.fallback, price: l.product.price,
        qty: l.qty, color: l.color, size: l.size,
      })),
      totals: {
        subtotal: t.subtotal, discount: t.discount, shipping: t.shipping,
        tax: t.tax, total: t.total, savings: t.savings,
      },
      coupon: state.coupon ? state.coupon.code : null,
      shippingMode: state.shipping,
      address: details.address,
      payment: details.payment,
      eta: new Date(Date.now() + (state.shipping === "express" ? 2 : 5) * 86400000).toISOString(),
    };

    const orders = [order].concat(state.orders);
    write(Object.assign({}, state, { orders, cart: [], coupon: null }));
    try { sessionStorage.setItem("aurora:lastOrder", order.id); } catch (e) { /* noop */ }
    return order;
  }

  const getOrder = (id) => state.orders.find((o) => o.id === id) || null;
  const lastOrder = () => {
    let id = null;
    try { id = sessionStorage.getItem("aurora:lastOrder"); } catch (e) { /* noop */ }
    return (id && getOrder(id)) || state.orders[0] || null;
  };

  /* ---------- Settings ---------- */
  function updateSettings(patch) {
    write(Object.assign({}, state, { settings: Object.assign({}, state.settings, patch) }));
  }
  function updateProfile(patch) {
    if (!state.user) return;
    write(Object.assign({}, state, { user: Object.assign({}, state.user, patch) }));
  }

  /* ---------- Search ---------- */
  function search(query, limit) {
    const q = String(query || "").trim().toLowerCase();
    if (!q) return [];
    const terms = q.split(/\s+/);
    const scored = DATA.products
      .map((p) => {
        const hay = (p.title + " " + p.brand + " " + p.category + " " + p.short + " " + p.tags.join(" ")).toLowerCase();
        let score = 0;
        terms.forEach((t) => {
          if (p.title.toLowerCase().startsWith(t)) score += 6;
          if (p.title.toLowerCase().indexOf(t) > -1) score += 4;
          if (p.brand.toLowerCase().indexOf(t) > -1) score += 3;
          if (p.category.indexOf(t) > -1) score += 2;
          if (hay.indexOf(t) > -1) score += 1;
        });
        return { p, score };
      })
      .filter((s) => s.score > 0)
      .sort((a, b) => b.score - a.score || b.p.rating - a.p.rating);
    return scored.slice(0, limit || 6).map((s) => s.p);
  }

  function suggestions(query, limit) {
    const q = String(query || "").trim().toLowerCase();
    if (!q) return [];
    const pool = new Set();
    DATA.products.forEach((p) => {
      if (p.brand.toLowerCase().indexOf(q) > -1) pool.add(p.brand);
      if (p.category.indexOf(q) > -1) pool.add(p.category);
      p.tags.forEach((t) => { if (t.indexOf(q) > -1) pool.add(t); });
    });
    return Array.from(pool).slice(0, limit || 4);
  }

  global.AURORA_STORE = {
    /* state */
    get: () => state, subscribe, reset: () => write(JSON.parse(JSON.stringify(DEFAULT_STATE))),
    /* catalogue */
    getProduct, getBySlug, relatedProducts, search, suggestions,
    /* theme */
    activeTheme, applyTheme, toggleTheme,
    /* cart */
    addToCart, updateQty, removeFromCart, clearCart, cartLines, cartCount, cartKey, totals,
    /* coupons + shipping */
    applyCoupon, removeCoupon, setShipping,
    /* wishlist */
    inWishlist, toggleWishlist, wishlistProducts,
    /* recent */
    trackView, recentProducts,
    /* auth */
    register, login, logout, isLoggedIn, initials, updateProfile,
    /* addresses */
    saveAddress, removeAddress, setDefaultAddress,
    /* orders */
    placeOrder, getOrder, lastOrder,
    /* settings */
    updateSettings,
  };

  /* Apply theme immediately to avoid a flash of the wrong palette */
  applyTheme();
})(window);
