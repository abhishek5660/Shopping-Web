/* ============================================================
   AURORA — Account dashboard
   Overview · orders · addresses · wishlist · settings
   ============================================================ */
(function (global) {
  "use strict";

  const UI = global.AURORA_UI;
  const S = global.AURORA_STORE;
  const C = global.AURORA_COMPONENTS;
  const { $, $$, icon, escapeHtml, money } = UI;

  const TABS = [
    { id: "overview",  label: "Overview",  ico: "grid" },
    { id: "orders",    label: "Orders",    ico: "package" },
    { id: "addresses", label: "Addresses", ico: "mapPin" },
    { id: "wishlist",  label: "Wishlist",  ico: "heart" },
    { id: "settings",  label: "Settings",  ico: "settings" },
  ];

  let active = "overview";

  /* ---------- Signed-out view ---------- */
  function renderSignedOut() {
    $("#accountMount").innerHTML =
      '<div class="panel" style="max-width:520px;margin-inline:auto;text-align:center;padding:44px 32px">' +
        '<div class="empty-art" style="margin-inline:auto">' + icon("user") + "</div>" +
        "<h2 class=\"mb-1\">Sign in to your account</h2>" +
        '<p class="muted mb-3">Track orders, save addresses and keep your wishlist in sync across devices.</p>' +
        '<a class="btn btn-primary btn-block" href="login.html?next=account.html">Sign in</a>' +
        '<a class="btn btn-ghost btn-block mt-2" href="register.html">Create an account</a>' +
      "</div>";
  }

  /* ---------- Sidebar ---------- */
  function sidebarHtml() {
    const st = S.get();
    const user = st.user;
    const spend = st.orders.reduce((n, o) => n + o.totals.total, 0);
    const tier = spend > 100000 ? "Platinum" : spend > 40000 ? "Gold" : "Member";

    return (
      '<aside class="account-nav">' +
        '<div class="panel acct-card">' +
          '<span class="avatar">' + S.initials(user.name) + "</span>" +
          "<h3>" + escapeHtml(user.name) + "</h3>" +
          "<p>" + escapeHtml(user.email) + "</p>" +
          '<span class="acct-tier">' + icon("sparkle") + tier + "</span>" +
        "</div>" +

        '<nav class="acct-links">' +
          TABS.map((t) => {
            let count = "";
            if (t.id === "orders" && st.orders.length) count = '<span class="cnt">' + st.orders.length + "</span>";
            if (t.id === "wishlist" && st.wishlist.length) count = '<span class="cnt">' + st.wishlist.length + "</span>";
            if (t.id === "addresses" && st.addresses.length) count = '<span class="cnt">' + st.addresses.length + "</span>";
            return (
              '<button class="acct-link' + (t.id === active ? " active" : "") + '" data-tab="' + t.id + '">' +
              icon(t.ico) + escapeHtml(t.label) + count + "</button>"
            );
          }).join("") +
          '<button class="acct-link" id="logoutBtn">' + icon("logout") + "Sign out</button>" +
        "</nav>" +
      "</aside>"
    );
  }

  /* ---------- Overview ---------- */
  function overviewHtml() {
    const st = S.get();
    const spend = st.orders.reduce((n, o) => n + o.totals.total, 0);
    const saved = st.orders.reduce((n, o) => n + (o.totals.savings || 0) + (o.totals.discount || 0), 0);

    const cards = [
      { ico: "package", val: st.orders.length, label: "Orders placed" },
      { ico: "wallet", val: money(spend), label: "Lifetime spend" },
      { ico: "tag", val: money(saved), label: "Total saved" },
      { ico: "heart", val: st.wishlist.length, label: "Wishlist items" },
    ];

    const recent = st.orders.slice(0, 2);

    return (
      '<div class="acct-panel active" data-panel="overview">' +
        "<h2 class=\"mb-3\">Hello, " + escapeHtml(st.user.name.split(" ")[0]) + "</h2>" +

        '<div class="stat-cards">' +
          cards
            .map((c) =>
              '<div class="card card-pad stat-card"><span class="sc-ico">' + icon(c.ico) + "</span>" +
              "<strong>" + c.val + "</strong><span>" + c.label + "</span></div>")
            .join("") +
        "</div>" +

        (recent.length
          ? '<div class="panel-head mt-4"><h3>Recent orders</h3>' +
            '<button class="tiny strong" data-goto="orders" style="color:var(--brand-600)">View all</button></div>' +
            recent.map(orderCard).join("")
          : '<div class="panel center" style="padding:40px 24px">' +
            '<div class="empty-art" style="margin-inline:auto">' + icon("package") + "</div>" +
            "<h3 class=\"mb-1\">No orders yet</h3>" +
            '<p class="muted mb-3">When you place your first order it will show up here with live tracking.</p>' +
            '<a class="btn btn-primary" href="products.html">Start shopping</a></div>') +
      "</div>"
    );
  }

  /* ---------- Orders ---------- */
  function orderCard(o) {
    const placed = new Date(o.placedAt);
    const daysOld = Math.floor((Date.now() - placed) / 86400000);
    const status =
      daysOld >= 5 ? { label: "Delivered", cls: "badge-success" } :
      daysOld >= 2 ? { label: "Out for delivery", cls: "badge-new" } :
      daysOld >= 1 ? { label: "Shipped", cls: "badge-new" } :
                     { label: "Confirmed", cls: "badge-success" };

    return (
      '<article class="card order-card">' +
        '<div class="order-head">' +
          '<div class="oh-col"><div class="oh-lbl">Order</div><div class="oh-val">' + escapeHtml(o.id) + "</div></div>" +
          '<div class="oh-col"><div class="oh-lbl">Placed</div><div class="oh-val">' + UI.dateLabel(o.placedAt) + "</div></div>" +
          '<div class="oh-col"><div class="oh-lbl">Total</div><div class="oh-val">' + money(o.totals.total) + "</div></div>" +
          '<div class="oh-col"><div class="oh-lbl">Status</div>' +
            '<span class="badge ' + status.cls + '">' + status.label + "</span></div>" +
        "</div>" +

        '<div class="order-body">' +
          o.items
            .map((it) =>
              '<div class="mini-item">' +
                '<img src="' + it.thumb + '" data-fallback="' + (it.fallback || "") + '" alt="" loading="lazy">' +
                '<div class="mi-body"><a class="mi-title" href="product.html?id=' + it.id + '">' + escapeHtml(it.title) + "</a>" +
                '<div class="mi-qty">Qty ' + it.qty + " · " + money(it.price) + " each</div></div>" +
                '<div class="mi-price">' + money(it.price * it.qty) + "</div>" +
              "</div>")
            .join("") +
        "</div>" +

        '<div class="order-foot">' +
          '<span class="tiny faint">' + (status.label === "Delivered"
            ? "Delivered on " + UI.dateLabel(o.eta)
            : "Arriving by " + UI.dateLabel(o.eta)) + " · " + escapeHtml(o.payment.label) + "</span>" +
          '<span class="flex gap-1 wrap">' +
            '<button class="btn btn-ghost btn-sm" data-reorder="' + escapeHtml(o.id) + '">' + icon("refresh") + "Buy again</button>" +
            '<button class="btn btn-soft btn-sm" data-invoice="' + escapeHtml(o.id) + '">Invoice</button>' +
          "</span>" +
        "</div>" +
      "</article>"
    );
  }

  function ordersHtml() {
    const st = S.get();
    if (!st.orders.length) {
      return (
        '<div class="acct-panel" data-panel="orders">' +
          C.emptyState({
            icon: "package",
            title: "No orders yet",
            message: "Your order history, invoices and tracking will live here.",
            ctaHref: "products.html",
            ctaText: "Browse products",
          }) +
        "</div>"
      );
    }
    return (
      '<div class="acct-panel" data-panel="orders">' +
        '<div class="page-title-row"><div><h2>Order history</h2>' +
        "<p>" + st.orders.length + " order" + (st.orders.length === 1 ? "" : "s") + " placed with Aurora.</p></div></div>" +
        st.orders.map(orderCard).join("") +
      "</div>"
    );
  }

  /* ---------- Addresses ---------- */
  function addressesHtml() {
    const st = S.get();
    return (
      '<div class="acct-panel" data-panel="addresses">' +
        '<div class="page-title-row"><div><h2>Saved addresses</h2>' +
        "<p>Used to speed up checkout. You can edit them any time.</p></div>" +
        '<button class="btn btn-primary btn-sm" id="addAddrBtn">' + icon("plus") + "Add address</button></div>" +

        (st.addresses.length
          ? '<div class="addr-grid">' +
            st.addresses
              .map((a) =>
                '<div class="card card-pad addr-card' + (a.isDefault ? " default" : "") + '">' +
                  (a.isDefault ? '<span class="badge badge-new addr-tag">Default</span>' : "") +
                  "<h4>" + escapeHtml(a.name) + ' <span class="badge">' + escapeHtml(a.type || "Home") + "</span></h4>" +
                  "<p>" + escapeHtml(a.line1) + (a.line2 ? "<br>" + escapeHtml(a.line2) : "") + "<br>" +
                  escapeHtml(a.city) + ", " + escapeHtml(a.state) + " " + escapeHtml(a.pin) + "<br>" +
                  "Phone: " + escapeHtml(a.phone) + "</p>" +
                  '<div class="addr-actions">' +
                    (a.isDefault ? "" : '<button data-default="' + a.id + '">Set as default</button>') +
                    '<button class="del" data-deladdr="' + a.id + '">Remove</button>' +
                  "</div>" +
                "</div>")
              .join("") +
            "</div>"
          : C.emptyState({
              icon: "mapPin",
              title: "No addresses saved",
              message: "Add one now, or save it automatically the next time you check out.",
            })) +
      "</div>"
    );
  }

  /* ---------- Wishlist ---------- */
  function wishlistHtml() {
    const items = S.wishlistProducts();
    return (
      '<div class="acct-panel" data-panel="wishlist">' +
        '<div class="page-title-row"><div><h2>Your wishlist</h2>' +
        "<p>" + items.length + " item" + (items.length === 1 ? "" : "s") + " saved.</p></div>" +
        '<a class="btn btn-ghost btn-sm" href="wishlist.html">Open full wishlist</a></div>' +
        (items.length
          ? '<div class="grid-products" id="acctWishGrid"></div>'
          : C.emptyState({
              icon: "heart",
              title: "Nothing saved yet",
              message: "Tap the heart on any product to keep it here.",
              ctaHref: "products.html",
              ctaText: "Browse products",
            })) +
      "</div>"
    );
  }

  /* ---------- Settings ---------- */
  function settingsHtml() {
    const st = S.get();
    const u = st.user;
    const s = st.settings;

    const toggle = (key, title, sub) =>
      '<div class="toggle-row"><div><strong>' + escapeHtml(title) + "</strong><span>" + escapeHtml(sub) + "</span></div>" +
      '<label class="switch"><input type="checkbox" data-setting="' + key + '"' + (s[key] ? " checked" : "") + ">" +
      '<span class="track"></span><span class="thumb"></span></label></div>';

    return (
      '<div class="acct-panel" data-panel="settings">' +
        "<h2 class=\"mb-3\">Account settings</h2>" +

        '<section class="panel mb-3">' +
          '<div class="panel-head"><h3>Profile</h3></div>' +
          '<form id="profileForm" novalidate>' +
            '<div class="form-row">' +
              '<div class="field"><label for="pfName">Full name</label>' +
                '<input class="input" id="pfName" name="name" value="' + escapeHtml(u.name) + '">' +
                '<span class="field-error"></span></div>' +
              '<div class="field"><label for="pfPhone">Mobile number</label>' +
                '<input class="input" id="pfPhone" name="phone" value="' + escapeHtml(u.phone || "") + '" inputmode="numeric">' +
                '<span class="field-error"></span></div>' +
            "</div>" +
            '<div class="field"><label for="pfEmail">Email address</label>' +
              '<input class="input" id="pfEmail" name="email" value="' + escapeHtml(u.email) + '">' +
              '<span class="field-error"></span></div>' +
            '<button class="btn btn-primary" type="submit">Save changes</button>' +
          "</form>" +
        "</section>" +

        '<section class="panel mb-3">' +
          '<div class="panel-head"><h3>Notifications</h3></div>' +
          toggle("orderUpdates", "Order updates", "Dispatch, delivery and delay notifications") +
          toggle("emailOffers", "Offers and promotions", "Sales, restocks and member pricing") +
          toggle("smsAlerts", "SMS alerts", "Delivery-day texts from the courier") +
          toggle("newsletter", "Weekly newsletter", "One email a week, product-led, no fluff") +
        "</section>" +

        '<section class="panel mb-3">' +
          '<div class="panel-head"><h3>Appearance</h3></div>' +
          '<div class="toggle-row"><div><strong>Dark mode</strong>' +
            "<span>Follows your system by default</span></div>" +
            '<label class="switch"><input type="checkbox" id="darkToggle"' +
              (S.activeTheme() === "dark" ? " checked" : "") + ">" +
            '<span class="track"></span><span class="thumb"></span></label></div>' +
        "</section>" +

        '<section class="panel">' +
          '<div class="panel-head"><h3>Danger zone</h3></div>' +
          '<div class="toggle-row"><div><strong>Clear local data</strong>' +
            "<span>Removes your cart, wishlist, orders and profile from this browser</span></div>" +
            '<button class="btn btn-danger btn-sm" id="resetBtn">Clear data</button></div>' +
        "</section>" +
      "</div>"
    );
  }

  /* ---------- Render ---------- */
  function render() {
    if (!S.isLoggedIn()) { renderSignedOut(); return; }

    $("#accountMount").innerHTML =
      '<div class="account-layout">' + sidebarHtml() +
      "<section>" + overviewHtml() + ordersHtml() + addressesHtml() + wishlistHtml() + settingsHtml() + "</section></div>";

    showTab(active);
    bind();
  }

  function showTab(id) {
    active = id;
    $$(".acct-panel").forEach((p) => p.classList.toggle("active", p.getAttribute("data-panel") === id));
    $$(".acct-link[data-tab]").forEach((b) => b.classList.toggle("active", b.getAttribute("data-tab") === id));
    if (location.hash.slice(1) !== id) history.replaceState({}, "", "#" + id);

    if (id === "wishlist") {
      const grid = $("#acctWishGrid");
      if (grid) C.renderGrid(grid, S.wishlistProducts(), { showCta: true });
    }
  }

  /* ---------- Events ---------- */
  function bind() {
    $$(".acct-link[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => showTab(btn.getAttribute("data-tab")));
    });
    $$("[data-goto]").forEach((btn) => {
      btn.addEventListener("click", () => showTab(btn.getAttribute("data-goto")));
    });

    $("#logoutBtn").addEventListener("click", () => {
      UI.modal({
        title: "Sign out?",
        body: "<p class='muted'>Your cart and wishlist stay saved on this device.</p>",
        confirmText: "Sign out",
      }).then((yes) => {
        if (!yes) return;
        S.logout();
        UI.toast("You've been signed out.", { type: "info" });
        setTimeout(() => { location.href = "index.html"; }, 600);
      });
    });

    /* addresses */
    const addBtn = $("#addAddrBtn");
    if (addBtn) addBtn.addEventListener("click", addAddress);

    $$("[data-default]").forEach((b) =>
      b.addEventListener("click", () => {
        S.setDefaultAddress(b.getAttribute("data-default"));
        UI.toast("Default address updated.", { type: "success" });
        render();
      })
    );

    $$("[data-deladdr]").forEach((b) =>
      b.addEventListener("click", () => {
        UI.modal({
          title: "Remove this address?",
          body: "<p class='muted'>You can always add it again at checkout.</p>",
          confirmText: "Remove",
          danger: true,
        }).then((yes) => {
          if (!yes) return;
          S.removeAddress(b.getAttribute("data-deladdr"));
          UI.toast("Address removed.", { type: "info" });
          render();
        });
      })
    );

    /* settings */
    const profileForm = $("#profileForm");
    if (profileForm) {
      profileForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const ok = UI.validateForm(profileForm, { name: ["required"], email: ["email"], phone: ["phone"] });
        if (!ok) return;
        const btn = profileForm.querySelector('[type="submit"]');
        UI.withLoading(btn, UI.delay(600)).then(() => {
          S.updateProfile({
            name: profileForm.name.value.trim(),
            email: profileForm.email.value.trim(),
            phone: profileForm.phone.value.trim(),
          });
          UI.toast("Profile updated.", { type: "success" });
          render();
        });
      });
    }

    $$("[data-setting]").forEach((input) => {
      input.addEventListener("change", () => {
        const patch = {};
        patch[input.getAttribute("data-setting")] = input.checked;
        S.updateSettings(patch);
        UI.toast("Preference saved.", { type: "success", duration: 1600 });
      });
    });

    const dark = $("#darkToggle");
    if (dark) {
      dark.addEventListener("change", () => {
        S.toggleTheme();
        const themeBtn = $("#themeToggle");
        if (themeBtn) themeBtn.innerHTML = UI.icon(S.activeTheme() === "dark" ? "sun" : "moon");
      });
    }

    const reset = $("#resetBtn");
    if (reset) {
      reset.addEventListener("click", () => {
        UI.modal({
          title: "Clear all local data?",
          body: "<p class='muted'>This wipes your cart, wishlist, saved addresses, orders and profile from this browser. It can't be undone.</p>",
          confirmText: "Clear everything",
          danger: true,
        }).then((yes) => {
          if (!yes) return;
          S.reset();
          UI.toast("All local data cleared.", { type: "info" });
          setTimeout(() => { location.href = "index.html"; }, 700);
        });
      });
    }
  }

  function onOrderAction(e) {
    const reorder = e.target.closest("[data-reorder]");
    if (reorder) {
      const order = S.getOrder(reorder.getAttribute("data-reorder"));
      if (!order) return;
      let added = 0;
      order.items.forEach((it) => {
        if (S.addToCart(it.id, { qty: it.qty, color: it.color, size: it.size }).ok) added++;
      });
      UI.toast(added ? added + " item(s) added back to your cart." : "Those items are no longer available.", {
        type: added ? "success" : "error",
      });
      if (added) C.bumpBadge("cartCount");
      return;
    }

    const invoice = e.target.closest("[data-invoice]");
    if (invoice) {
      const order = S.getOrder(invoice.getAttribute("data-invoice"));
      if (!order) return;
      UI.modal({
        title: "Invoice " + order.id,
        confirmText: "Print",
        cancelText: "Close",
        body:
          '<p class="tiny faint mb-2">Placed ' + UI.dateLabel(order.placedAt) + "</p>" +
          order.items
            .map((it) =>
              '<div class="sum-row"><span>' + escapeHtml(it.title) + " × " + it.qty + "</span><span>" +
              money(it.price * it.qty) + "</span></div>")
            .join("") +
          '<hr class="divider">' +
          '<div class="sum-row"><span>Subtotal</span><span>' + money(order.totals.subtotal) + "</span></div>" +
          (order.totals.discount ? '<div class="sum-row discount"><span>Discount</span><span>− ' + money(order.totals.discount) + "</span></div>" : "") +
          '<div class="sum-row"><span>Delivery</span><span>' + (order.totals.shipping ? money(order.totals.shipping) : "Free") + "</span></div>" +
          '<div class="sum-row"><span>GST</span><span>' + money(order.totals.tax) + "</span></div>" +
          '<div class="sum-total"><span class="lbl">Total</span><span class="val">' + money(order.totals.total) + "</span></div>",
      }).then((print) => { if (print) window.print(); });
    }
  }

  function addAddress() {
    UI.modal({
      title: "Add a new address",
      confirmText: "Save address",
      body:
        '<div class="field"><label for="naName">Full name</label><input class="input" id="naName" placeholder="Recipient name"></div>' +
        '<div class="field"><label for="naPhone">Mobile number</label><input class="input" id="naPhone" inputmode="numeric" placeholder="10-digit mobile"></div>' +
        '<div class="field"><label for="naLine1">Address</label><input class="input" id="naLine1" placeholder="House, building, street"></div>' +
        '<div class="form-row">' +
          '<div class="field"><label for="naCity">City</label><input class="input" id="naCity" placeholder="City"></div>' +
          '<div class="field"><label for="naState">State</label><input class="input" id="naState" placeholder="State"></div>' +
        "</div>" +
        '<div class="field"><label for="naPin">PIN code</label><input class="input" id="naPin" inputmode="numeric" maxlength="6" placeholder="6-digit PIN"></div>',
    }).then((yes) => {
      if (!yes) return;
      const get = (id) => { const n = document.getElementById(id); return n ? n.value.trim() : ""; };
      const addr = {
        name: get("naName"), phone: get("naPhone"), line1: get("naLine1"),
        city: get("naCity"), state: get("naState"), pin: get("naPin"), type: "Home",
      };
      if (!addr.name || !addr.line1 || !addr.city || !addr.pin) {
        UI.toast("Please fill in name, address, city and PIN code.", { type: "error" });
        return;
      }
      S.saveAddress(addr);
      UI.toast("Address saved.", { type: "success" });
      render();
    });
  }

  /* ---------- Init ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    global.AURORA_APP.boot({ active: "" });
    /* bound once — order cards are re-rendered, so delegation lives on document */
    document.addEventListener("click", onOrderAction);
    const hash = location.hash.slice(1);
    if (TABS.some((t) => t.id === hash)) active = hash;
    render();
    window.addEventListener("hashchange", () => {
      const h = location.hash.slice(1);
      if (TABS.some((t) => t.id === h) && S.isLoggedIn()) showTab(h);
    });
  });
})(window);
