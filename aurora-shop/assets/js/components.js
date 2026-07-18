/* ============================================================
   AURORA — Reusable components
   Header · Footer · Product card · Grids · Empty states
   ============================================================ */
(function (global) {
  "use strict";

  const UI = global.AURORA_UI;
  const S = global.AURORA_STORE;
  const DATA = global.AURORA_DATA;
  const { icon, money, escapeHtml, stars } = UI;

  /* ---------- Brand mark ---------- */
  function brandMark() {
    return (
      '<span class="brand-mark">' +
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round">' + UI.ICONS.sparkle + "</svg></span>"
    );
  }

  /* ---------- Product card ---------- */
  function productCard(p, opts) {
    const o = opts || {};
    const fav = S.inWishlist(p.id);
    const href = "product.html?id=" + p.id;
    const badges = [];

    if (!p.inStock) badges.push('<span class="badge badge-out">Out of stock</span>');
    else if (p.discount >= 25) badges.push('<span class="badge badge-sale">' + p.discount + "% OFF</span>");
    if (p.tags.indexOf("new") > -1) badges.push('<span class="badge badge-new">New</span>');
    if (p.tags.indexOf("bestseller") > -1) badges.push('<span class="badge badge-hot">Bestseller</span>');

    return (
      '<article class="product-card reveal" data-product="' + p.id + '">' +
        '<a class="pc-media" href="' + href + '" aria-label="' + escapeHtml(p.title) + '">' +
          '<img src="' + p.thumb + '" data-fallback="' + p.fallback + '" alt="' + escapeHtml(p.title) +
            '" loading="lazy" width="400" height="400">' +
          '<div class="pc-badges">' + badges.join("") + "</div>" +
        "</a>" +
        '<button class="pc-fav' + (fav ? " active" : "") + '" data-fav="' + p.id + '" ' +
          'aria-label="' + (fav ? "Remove from" : "Add to") + ' wishlist" aria-pressed="' + fav + '">' +
          icon("heart") + "</button>" +
        (p.inStock
          ? '<div class="pc-quick"><button class="btn btn-dark btn-sm btn-block" data-add="' + p.id + '">' +
            icon("cart") + "Quick add</button></div>"
          : "") +
        '<div class="pc-body">' +
          '<span class="pc-brand">' + escapeHtml(p.brand) + "</span>" +
          '<a class="pc-title" href="' + href + '">' + escapeHtml(p.title) + "</a>" +
          '<p class="pc-desc">' + escapeHtml(p.short) + "</p>" +
          '<div class="rating-inline">' + stars(p.rating) +
            "<span>" + p.rating.toFixed(1) + " (" + UI.num(p.ratingCount) + ")</span></div>" +
          '<div class="pc-meta">' +
            '<span class="price"><span class="now">' + money(p.price) + "</span>" +
            (p.mrp > p.price
              ? '<span class="was">' + money(p.mrp) + '</span><span class="off">' + p.discount + "% off</span>"
              : "") +
            "</span>" +
          "</div>" +
          (o.showCta
            ? '<div class="pc-cta">' +
              (p.inStock
                ? '<button class="btn btn-primary btn-sm btn-block" data-add="' + p.id + '">' + icon("cart") + "Add to cart</button>"
                : '<button class="btn btn-ghost btn-sm btn-block" disabled>Out of stock</button>') +
              "</div>"
            : "") +
        "</div>" +
      "</article>"
    );
  }

  function renderGrid(container, products, opts) {
    if (!container) return;
    if (!products.length) {
      container.innerHTML = "";
      return;
    }
    container.innerHTML = products.map((p) => productCard(p, opts)).join("");
    UI.observeReveals(container);
  }

  /* ---------- Empty state ---------- */
  function emptyState(o) {
    return (
      '<div class="empty-state">' +
      '<div class="empty-art">' + icon(o.icon || "box") + "</div>" +
      "<h3>" + escapeHtml(o.title) + "</h3>" +
      "<p>" + escapeHtml(o.message) + "</p>" +
      (o.ctaHref
        ? '<a class="btn btn-primary" href="' + o.ctaHref + '">' + escapeHtml(o.ctaText || "Browse products") +
          icon("arrowRight") + "</a>"
        : "") +
      "</div>"
    );
  }

  /* ---------- Header ---------- */
  function headerHTML(active) {
    const st = S.get();
    const user = st.user;

    const catLinks = DATA.categories
      .map((c) => '<a href="products.html?category=' + c.id + '"' +
        (active === c.id ? ' class="active"' : "") + ">" + escapeHtml(c.name) + "</a>")
      .join("");

    return (
      /* Clearly identifies the site as a non-commercial demo. This matters for
         Safe Browsing: a shop-like site asking for card details on a shared
         subdomain looks like phishing unless it says otherwise. */
      '<div class="demo-bar" role="note">' +
        icon("info") +
        "<span><strong>Portfolio demo.</strong> This is not a real shop — no products are sold, " +
        "no payments are processed and nothing you type is sent anywhere. " +
        "Please don't enter real card details.</span>" +
      "</div>" +

      '<div class="announce">' +
        icon("zap") +
        '<span>Festive Week is live — up to 45% off sitewide.</span>' +
        '<span class="hide-xs">Use code <span class="code">FESTIVE20</span></span>' +
      "</div>" +

      '<div class="container header-main">' +
        '<button class="h-btn nav-toggle" id="navToggle" aria-label="Open menu" aria-expanded="false">' +
          icon("menu") + "</button>" +

        '<a class="brand" href="index.html">' + brandMark() +
          '<span class="brand-name">AUR<span>O</span>RA</span></a>' +

        '<div class="search-wrap" id="searchWrap">' +
          '<form class="search-box" id="searchForm" role="search" autocomplete="off">' +
            '<span class="s-icon">' + icon("search") + "</span>" +
            '<input type="search" id="searchInput" name="q" placeholder="Search for headphones, laptops, sneakers…" ' +
              'aria-label="Search products" aria-autocomplete="list" aria-controls="suggestBox">' +
            '<button type="button" class="s-clear" id="searchClear" aria-label="Clear search">' + icon("close") + "</button>" +
            '<button type="submit" class="btn btn-primary s-go">Search</button>' +
          "</form>" +
          '<div class="suggest" id="suggestBox" role="listbox"></div>' +
        "</div>" +

        '<div class="header-actions">' +
          '<button class="h-btn" id="themeToggle" aria-label="Toggle dark mode" title="Toggle theme"></button>' +
          '<a class="h-btn" href="wishlist.html" aria-label="Wishlist">' + icon("heart") +
            '<span class="h-count" id="wishCount"></span></a>' +
          '<a class="h-btn" href="cart.html" aria-label="Shopping cart">' + icon("cart") +
            '<span class="h-count" id="cartCount"></span></a>' +
          '<a class="h-account" href="' + (user ? "account.html" : "login.html") + '" ' +
            'aria-label="' + (user ? "Your account" : "Sign in to your account") + '">' +
            '<span class="avatar">' + (user ? S.initials(user.name) : icon("user")) + "</span>" +
            '<span class="ha-text">' +
              '<span class="ha-1">' + (user ? "Hello, " + escapeHtml(user.name.split(" ")[0]) : "Hello, sign in") + "</span>" +
              '<span class="ha-2">' + (user ? "Account &amp; orders" : "Account") + "</span>" +
            "</span></a>" +
        "</div>" +
      "</div>" +

      '<nav class="header-nav" aria-label="Categories"><div class="container">' +
        '<div class="cat-nav">' +
          '<a href="products.html"' + (active === "all" ? ' class="active"' : "") + ">All products</a>" +
          catLinks +
          '<a href="products.html?sort=discount" class="deal">' + "Today's deals</a>" +
          '<a href="products.html?sort=newest">New arrivals</a>' +
        "</div>" +
      "</div></nav>"
    );
  }

  function drawerHTML(active) {
    const st = S.get();
    const links = DATA.categories
      .map((c) => '<a class="md-link' + (active === c.id ? " active" : "") +
        '" href="products.html?category=' + c.id + '">' + icon(c.id === "audio" ? "package" : "box") +
        escapeHtml(c.name) + "</a>")
      .join("");

    return (
      '<div class="md-head">' +
        '<a class="brand" href="index.html">' + brandMark() + '<span class="brand-name">AURORA</span></a>' +
        '<button class="h-btn" id="drawerClose" aria-label="Close menu">' + icon("close") + "</button>" +
      "</div>" +
      '<div class="md-body">' +
        '<div class="md-label">Shop</div>' +
        '<a class="md-link' + (active === "all" ? " active" : "") + '" href="products.html">' +
          icon("grid") + "All products</a>" + links +
        '<a class="md-link" href="products.html?sort=discount">' + icon("tag") + "Today's deals</a>" +
        '<div class="md-label">You</div>' +
        '<a class="md-link" href="cart.html">' + icon("cart") + "Cart" +
          '<span class="badge md-badge" id="drawerCart">0</span></a>' +
        '<a class="md-link" href="wishlist.html">' + icon("heart") + "Wishlist" +
          '<span class="badge md-badge" id="drawerWish">0</span></a>' +
        '<a class="md-link" href="account.html">' + icon("user") + "My account</a>" +
        (st.user
          ? '<button class="md-link" id="drawerLogout">' + icon("logout") + "Sign out</button>"
          : '<a class="md-link" href="login.html">' + icon("logout") + "Sign in</a>") +
      "</div>"
    );
  }

  /* ---------- Footer ---------- */
  function footerHTML() {
    const cats = DATA.categories
      .map((c) => '<li><a href="products.html?category=' + c.id + '">' + escapeHtml(c.name) + "</a></li>")
      .join("");

    return (
      '<div class="container">' +
        '<section class="newsletter">' +
          "<div><h3>Get 10% off your first order</h3>" +
          "<p>Join 40,000+ subscribers for early access to drops, restocks and members-only pricing. " +
          "No spam — unsubscribe in one click.</p></div>" +
          "<div>" +
            '<form class="nl-form" id="newsletterForm" novalidate>' +
              '<input type="email" name="email" placeholder="you@example.com" aria-label="Email address" required>' +
              '<button class="btn" type="submit">Subscribe' + icon("arrowRight") + "</button>" +
            "</form>" +
            '<p class="nl-note">By subscribing you agree to our privacy policy.</p>' +
          "</div>" +
        "</section>" +

        '<div class="footer-grid">' +
          '<div class="footer-brand">' +
            '<a class="brand" href="index.html">' + brandMark() + '<span class="brand-name">AURORA</span></a>' +
            "<p>Considered products for everyday life — engineered well, priced fairly and " +
            "backed by a two-year promise.</p>" +
            '<div class="socials">' +
              '<a href="#" aria-label="Instagram">' + icon("instagram") + "</a>" +
              '<a href="#" aria-label="Twitter">' + icon("twitter") + "</a>" +
              '<a href="#" aria-label="Facebook">' + icon("facebook") + "</a>" +
              '<a href="#" aria-label="YouTube">' + icon("youtube") + "</a>" +
              '<a href="#" aria-label="LinkedIn">' + icon("linkedin") + "</a>" +
            "</div>" +
            '<div class="pay-row">' +
              '<span class="pay-chip">VISA</span><span class="pay-chip">Mastercard</span>' +
              '<span class="pay-chip">UPI</span><span class="pay-chip">RuPay</span>' +
              '<span class="pay-chip">Net Banking</span><span class="pay-chip">COD</span>' +
            "</div>" +
          "</div>" +

          '<div class="footer-col"><h4>Shop</h4><ul>' + cats +
            '<li><a href="products.html?sort=discount">Deals</a></li>' +
            '<li><a href="products.html?sort=newest">New arrivals</a></li></ul></div>' +

          '<div class="footer-col"><h4>Support</h4><ul>' +
            '<li><a href="#">Help centre</a></li><li><a href="#">Track your order</a></li>' +
            '<li><a href="#">Shipping &amp; delivery</a></li><li><a href="#">Returns &amp; refunds</a></li>' +
            '<li><a href="#">Warranty claims</a></li><li><a href="#">Contact us</a></li></ul></div>' +

          '<div class="footer-col"><h4>Company</h4><ul>' +
            '<li><a href="#">About Aurora</a></li><li><a href="#">Careers</a></li>' +
            '<li><a href="#">Sustainability</a></li><li><a href="#">Press</a></li>' +
            '<li><a href="#">Affiliates</a></li></ul></div>' +

          '<div class="footer-col"><h4>Get in touch</h4><ul>' +
            '<li><a href="mailto:care@aurora.shop">care@aurora.shop</a></li>' +
            '<li><a href="tel:+911800123456">1800 123 456 (toll free)</a></li>' +
            "<li><span class=\"faint tiny\">Mon–Sat, 9am – 8pm IST</span></li>" +
            '<li><span class="faint tiny">Aurora Retail Pvt. Ltd.<br>Bengaluru, India</span></li></ul></div>' +
        "</div>" +

        '<div class="footer-disclaimer">' +
          "<strong>Disclaimer:</strong> Aurora is a fictional storefront built as a front-end " +
          "portfolio project by Abhishek Katoch. No goods are sold, no orders are fulfilled and no " +
          "payments are processed. All brands, products, prices and reviews are invented. " +
          "Everything you enter stays in your own browser's local storage and is never transmitted " +
          "to any server. Source: " +
          '<a href="https://github.com/abhishek5660" target="_blank" rel="noopener">github.com/abhishek5660</a>' +
        "</div>" +

        '<div class="footer-bottom">' +
          "<p>© " + new Date().getFullYear() + " Aurora — fictional demo storefront.</p>" +
          "<nav><a href=\"#\">Privacy</a><a href=\"#\">Terms</a><a href=\"#\">Cookies</a>" +
          "<a href=\"#\">Accessibility</a></nav>" +
        "</div>" +
      "</div>"
    );
  }

  /* ---------- Mount ---------- */
  function mountChrome(active) {
    const header = document.getElementById("siteHeader");
    if (header) {
      header.className = "site-header";
      header.innerHTML = headerHTML(active);
    }

    if (!document.getElementById("mobileDrawer")) {
      const backdrop = UI.el("div", { class: "drawer-backdrop", id: "drawerBackdrop" });
      const drawer = UI.el("aside", { class: "mobile-drawer", id: "mobileDrawer" });
      drawer.innerHTML = drawerHTML(active);
      document.body.appendChild(backdrop);
      document.body.appendChild(drawer);
    }

    const footer = document.getElementById("siteFooter");
    if (footer) {
      footer.className = "site-footer";
      footer.innerHTML = footerHTML();
    }
  }

  /* ---------- Cart / wishlist button delegation ---------- */
  function bindCatalogActions(root) {
    (root || document).addEventListener("click", (e) => {
      const addBtn = e.target.closest("[data-add]");
      if (addBtn) {
        e.preventDefault();
        const id = addBtn.getAttribute("data-add");
        const res = S.addToCart(id, {
          qty: addBtn.getAttribute("data-qty") || 1,
          color: addBtn.getAttribute("data-color") || undefined,
          size: addBtn.getAttribute("data-size") || undefined,
        });
        UI.toast(res.message, { type: res.ok ? "success" : "error", title: res.ok ? "Added to cart" : "Couldn't add" });
        if (res.ok) bumpBadge("cartCount");
        return;
      }

      const favBtn = e.target.closest("[data-fav]");
      if (favBtn) {
        e.preventDefault();
        const res = S.toggleWishlist(favBtn.getAttribute("data-fav"));
        favBtn.classList.toggle("active", res.added);
        favBtn.setAttribute("aria-pressed", String(res.added));
        UI.toast(res.message, { type: res.added ? "success" : "info" });
        if (res.added) bumpBadge("wishCount");
      }
    });
  }

  function bumpBadge(id) {
    const badge = document.getElementById(id);
    if (!badge) return;
    badge.classList.remove("bump");
    void badge.offsetWidth;
    badge.classList.add("bump");
  }

  /* ---------- Badge sync ---------- */
  function syncBadges() {
    const counts = {
      cartCount: S.cartCount(),
      wishCount: S.get().wishlist.length,
    };
    Object.keys(counts).forEach((id) => {
      const node = document.getElementById(id);
      if (!node) return;
      node.textContent = counts[id] > 99 ? "99+" : counts[id];
      node.setAttribute("data-count", counts[id]);
    });
    const dc = document.getElementById("drawerCart");
    const dw = document.getElementById("drawerWish");
    if (dc) dc.textContent = counts.cartCount;
    if (dw) dw.textContent = counts.wishCount;
  }

  /* ---------- Product rail (horizontal scroller) ---------- */
  function renderRail(container, products) {
    if (!container) return;
    container.innerHTML = products.map((p) => productCard(p)).join("");
    UI.observeReveals(container);
  }

  global.AURORA_COMPONENTS = {
    productCard, renderGrid, renderRail, emptyState,
    mountChrome, bindCatalogActions, syncBadges, bumpBadge, brandMark,
  };
})(window);
