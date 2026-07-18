/* ============================================================
   AURORA — Product detail page
   Gallery + zoom · options · tabs · reviews · related
   ============================================================ */
(function (global) {
  "use strict";

  const UI = global.AURORA_UI;
  const S = global.AURORA_STORE;
  const C = global.AURORA_COMPONENTS;
  const DATA = global.AURORA_DATA;
  const { $, $$, icon, escapeHtml, money, stars } = UI;

  let product = null;
  const sel = { color: null, size: null, qty: 1, image: 0 };

  /* ---------- Resolve product ---------- */
  function resolve() {
    const id = UI.param("id");
    const slug = UI.param("slug");
    return (id && S.getProduct(id)) || (slug && S.getBySlug(slug)) || null;
  }

  /* ---------- Breadcrumb ---------- */
  function renderCrumb() {
    const cat = DATA.categories.find((c) => c.id === product.category);
    $("#crumb").innerHTML =
      '<a href="index.html">Home</a><span class="sep">/</span>' +
      '<a href="products.html">Products</a><span class="sep">/</span>' +
      '<a href="products.html?category=' + product.category + '">' + escapeHtml(cat ? cat.name : product.category) + "</a>" +
      '<span class="sep">/</span><span class="current">' + escapeHtml(product.title) + "</span>";
  }

  /* ---------- Main detail ---------- */
  function stockInfo() {
    if (!product.inStock) return { cls: "out", text: "Out of stock — notify me when it's back" };
    if (product.stock <= 10) return { cls: "low", text: "Only " + product.stock + " left in stock — order soon" };
    return { cls: "", text: "In stock — dispatched within 24 hours" };
  }

  function renderPdp() {
    const st = stockInfo();
    const fav = S.inWishlist(product.id);
    const badges = [];
    if (product.discount >= 25) badges.push('<span class="badge badge-sale">' + product.discount + "% OFF</span>");
    if (product.tags.indexOf("new") > -1) badges.push('<span class="badge badge-new">New</span>');
    if (product.tags.indexOf("bestseller") > -1) badges.push('<span class="badge badge-hot">Bestseller</span>');
    if (!product.inStock) badges.push('<span class="badge badge-out">Out of stock</span>');

    const colorBlock = product.colors.length
      ? '<div class="opt-block"><span class="label">Colour: <span class="chosen" id="colorChosen">' +
        escapeHtml(sel.color) + "</span></span>" +
        '<div class="opt-row" id="colorRow">' +
        product.colors
          .map((c) => '<button class="opt-pill' + (c === sel.color ? " active" : "") + '" data-color="' + escapeHtml(c) + '">' + escapeHtml(c) + "</button>")
          .join("") +
        "</div></div>"
      : "";

    const sizeBlock = product.sizes.length
      ? '<div class="opt-block"><span class="label">Variant: <span class="chosen" id="sizeChosen">' +
        escapeHtml(sel.size) + "</span></span>" +
        '<div class="opt-row" id="sizeRow">' +
        product.sizes
          .map((s) => '<button class="opt-pill' + (s === sel.size ? " active" : "") + '" data-size="' + escapeHtml(s) + '">' + escapeHtml(s) + "</button>")
          .join("") +
        "</div></div>"
      : "";

    $("#pdpMount").innerHTML =
      '<div class="pdp">' +

        /* ----- Gallery ----- */
        '<div class="gallery">' +
          '<div class="gal-main" id="galMain">' +
            '<img id="galImage" src="' + product.images[0] + '" data-fallback="' + product.fallbacks[0] +
              '" alt="' + escapeHtml(product.title) + '" width="800" height="800">' +
            '<div class="gal-zoom" id="galZoom"></div>' +
            '<div class="gal-badges">' + badges.join("") + "</div>" +
            '<span class="gal-hint">' + icon("zoom") + "Hover to zoom · click to expand</span>" +
          "</div>" +
          '<div class="gal-thumbs" id="galThumbs">' +
            product.images
              .map((src, i) =>
                '<button class="gal-thumb' + (i === 0 ? " active" : "") + '" data-img="' + i + '" ' +
                'aria-label="View image ' + (i + 1) + '"><img src="' + src +
                '" data-fallback="' + product.fallbacks[i] + '" alt="" loading="lazy"></button>')
              .join("") +
          "</div>" +
        "</div>" +

        /* ----- Info ----- */
        "<div>" +
          '<span class="pdp-brand">' + escapeHtml(product.brand) + "</span>" +
          "<h1>" + escapeHtml(product.title) + "</h1>" +

          '<div class="pdp-rating-row">' +
            '<span class="rating-pill">' + product.rating.toFixed(1) + icon("star") + "</span>" +
            stars(product.rating) +
            '<a href="#reviews">' + UI.num(product.ratingCount) + " ratings</a>" +
            '<span class="pdp-sold">' + UI.num(product.sold) + "+ sold</span>" +
          "</div>" +

          '<div class="pdp-price">' +
            '<span class="now">' + money(product.price) + "</span>" +
            (product.mrp > product.price
              ? '<span class="was">' + money(product.mrp) + '</span><span class="off">' + product.discount + "% off</span>"
              : "") +
            '<span class="pdp-tax">Inclusive of all taxes · EMI from ' + money(Math.round(product.price / 12)) + "/month</span>" +
          "</div>" +

          '<p class="pdp-desc">' + escapeHtml(product.short) + "</p>" +

          colorBlock + sizeBlock +

          '<div class="stock-line"><span class="stock-dot ' + st.cls + '"></span><span>' + st.text + "</span></div>" +

          '<div class="buy-row">' +
            '<div class="qty" id="pdpQty">' +
              '<button data-step="-1" aria-label="Decrease quantity">−</button>' +
              '<input type="number" id="qtyInput" value="1" min="1" max="' + Math.max(1, product.stock) + '" aria-label="Quantity">' +
              '<button data-step="1" aria-label="Increase quantity">+</button>' +
            "</div>" +
            (product.inStock
              ? '<button class="btn btn-primary btn-lg" id="addBtn">' + icon("cart") + "Add to cart</button>" +
                '<button class="btn btn-dark btn-lg" id="buyBtn">Buy now</button>'
              : '<button class="btn btn-ghost btn-lg" disabled>Out of stock</button>') +
            '<button class="btn btn-ghost btn-icon" id="favBtn" aria-pressed="' + fav + '" ' +
              'aria-label="Toggle wishlist" style="' + (fav ? "color:var(--danger-500)" : "") + '">' + icon("heart") + "</button>" +
          "</div>" +

          '<div class="usp-grid">' +
            usp("truck", "Free delivery", "On orders over ₹4,999") +
            usp("refresh", "30-day returns", "Free pickup from your door") +
            usp("shield", product.specs.Warranty && product.specs.Warranty !== "Not applicable" ? product.specs.Warranty + " warranty" : "Quality assured", "Brand-backed coverage") +
            usp("lock", "Secure payment", "UPI, cards, net banking, COD") +
          "</div>" +

          '<div class="delivery-box">' +
            "<h4>Check delivery to your area</h4>" +
            '<div class="pin-row">' +
              '<input class="input" id="pinInput" placeholder="Enter 6-digit PIN code" inputmode="numeric" maxlength="6">' +
              '<button class="btn btn-soft" id="pinBtn">Check</button>' +
            "</div>" +
            '<p class="tiny faint mt-1" id="pinResult">Usually delivered in 2–5 business days.</p>' +
          "</div>" +
        "</div>" +
      "</div>";
  }

  function usp(ic, title, sub) {
    return '<div class="usp">' + icon(ic) + "<div><strong>" + escapeHtml(title) + "</strong><span>" + escapeHtml(sub) + "</span></div></div>";
  }

  /* ---------- Tabs ---------- */
  function renderTabs() {
    const specRows = Object.keys(product.specs)
      .map((k) => "<tr><th>" + escapeHtml(k) + "</th><td>" + escapeHtml(product.specs[k]) + "</td></tr>")
      .join("");

    const dist = [5, 4, 3, 2, 1].map((star) => {
      const base = { 5: 0.62, 4: 0.24, 3: 0.08, 2: 0.04, 1: 0.02 }[star];
      const shift = (product.rating - 4.4) * 0.12;
      const pct = Math.max(1, Math.round((base + (star >= 4 ? shift : -shift / 2)) * 100));
      return { star, pct };
    });
    const distTotal = dist.reduce((n, d) => n + d.pct, 0);

    $("#tabsMount").innerHTML =
      '<div class="tabs" id="tabs">' +
        '<div class="tab-nav" role="tablist">' +
          '<button class="tab-btn active" data-tab="overview" role="tab">Overview</button>' +
          '<button class="tab-btn" data-tab="specs" role="tab">Specifications</button>' +
          '<button class="tab-btn" data-tab="reviews" role="tab" id="reviews">Reviews (' + product.reviews.length + ")</button>" +
          '<button class="tab-btn" data-tab="shipping" role="tab">Shipping &amp; returns</button>' +
        "</div>" +

        '<div class="tab-panel active" data-panel="overview">' +
          '<div class="prose">' +
            "<p>" + escapeHtml(product.short) + "</p>" +
            "<h4>What makes it good</h4><ul>" +
            product.highlights.map((h) => "<li>" + escapeHtml(h) + "</li>").join("") +
            "</ul>" +
            "<h4>In the box</h4><ul><li>" + escapeHtml(product.title) + "</li>" +
            "<li>USB-C charging cable or accessory kit (product dependent)</li>" +
            "<li>Quick-start guide and warranty card</li></ul>" +
          "</div>" +
        "</div>" +

        '<div class="tab-panel" data-panel="specs">' +
          '<table class="spec-table"><tbody>' +
            "<tr><th>Brand</th><td>" + escapeHtml(product.brand) + "</td></tr>" +
            "<tr><th>Model</th><td>" + escapeHtml(product.title) + "</td></tr>" +
            specRows +
            (product.colors.length ? "<tr><th>Colours</th><td>" + product.colors.map(escapeHtml).join(", ") + "</td></tr>" : "") +
            (product.sizes.length ? "<tr><th>Variants</th><td>" + product.sizes.map(escapeHtml).join(", ") + "</td></tr>" : "") +
          "</tbody></table>" +
        "</div>" +

        '<div class="tab-panel" data-panel="reviews">' +
          '<div class="reviews-layout">' +
            '<aside class="rating-summary">' +
              '<div class="rating-big">' + product.rating.toFixed(1) + "</div>" +
              stars(product.rating) +
              '<div class="cnt">' + UI.num(product.ratingCount) + " verified ratings</div>" +
              '<div class="rating-bars">' +
                dist
                  .map((d) => {
                    const w = Math.round((d.pct / distTotal) * 100);
                    return (
                      '<div class="rbar"><span class="lbl">' + d.star + "★</span>" +
                      '<span class="track"><span class="fill" data-w="' + w + '"></span></span>' +
                      '<span class="pct">' + w + "%</span></div>"
                    );
                  })
                  .join("") +
              "</div>" +
            "</aside>" +

            "<div>" +
              '<div class="flex between items-center mb-2 wrap gap-1">' +
                "<h3>Customer reviews</h3>" +
                '<button class="btn btn-soft btn-sm" id="writeReviewBtn">' + icon("edit") + "Write a review</button>" +
              "</div>" +
              '<div id="reviewList">' + product.reviews.map(reviewHtml).join("") + "</div>" +

              '<form class="review-form hide" id="reviewForm" novalidate>' +
                "<h4 class=\"mb-2\">Share your experience</h4>" +
                '<div class="field"><span class="label">Your rating</span>' +
                  '<div class="star-picker" id="starPicker">' +
                    [1, 2, 3, 4, 5].map((n) => '<button type="button" data-star="' + n + '" aria-label="' + n + ' star">' + icon("star") + "</button>").join("") +
                  "</div>" +
                "</div>" +
                '<div class="field"><label for="revTitle">Headline</label>' +
                  '<input class="input" id="revTitle" name="title" placeholder="Sum it up in a few words">' +
                  '<span class="field-error"></span></div>' +
                '<div class="field"><label for="revBody">Your review</label>' +
                  '<textarea class="textarea" id="revBody" name="body" placeholder="What did you like or dislike? How did you use it?"></textarea>' +
                  '<span class="field-error"></span></div>' +
                '<button class="btn btn-primary" type="submit">Submit review</button>' +
              "</form>" +
            "</div>" +
          "</div>" +
        "</div>" +

        '<div class="tab-panel" data-panel="shipping">' +
          '<div class="prose">' +
            "<h4>Delivery</h4>" +
            "<p>Standard delivery is free on orders above ₹4,999 and ₹149 otherwise, arriving in 3–5 business days. " +
            "Express delivery costs ₹349 and arrives within 2 business days in serviceable PIN codes.</p>" +
            "<h4>Returns</h4>" +
            "<p>You have 30 days from delivery to return an unused product in its original packaging. " +
            "Pickup is free — we collect from your address and refund to the original payment method within 5 working days.</p>" +
            "<h4>Warranty</h4>" +
            "<p>" + escapeHtml(product.specs.Warranty || "Standard manufacturer warranty") +
            " covering manufacturing defects. Accidental damage and normal wear are excluded.</p>" +
            "<h4>Cancellations</h4>" +
            "<p>Orders can be cancelled free of charge any time before dispatch from your account's order history.</p>" +
          "</div>" +
        "</div>" +
      "</div>";

    /* animate rating bars */
    requestAnimationFrame(() => {
      $$("#tabsMount .rbar .fill").forEach((f) => { f.style.width = f.getAttribute("data-w") + "%"; });
    });
  }

  function reviewHtml(r) {
    return (
      '<article class="review-item">' +
        '<div class="rev-head">' +
          '<span class="avatar">' + S.initials(r.name) + "</span>" +
          "<div><div class=\"rev-name\">" + escapeHtml(r.name) +
            (r.verified ? '<span class="verified">' + icon("checkCircle") + "Verified purchase</span>" : "") +
          "</div>" +
          '<div class="rev-date">' + UI.dateLabel(r.date) + " · " + UI.timeAgo(r.date) + "</div></div>" +
        "</div>" +
        stars(r.rating) +
        '<div class="rev-title">' + escapeHtml(r.title) + "</div>" +
        '<p class="rev-body">' + escapeHtml(r.body) + "</p>" +
        '<div class="rev-foot">' +
          '<button class="rev-helpful" data-helpful="' + r.id + '">' + icon("thumbsUp") +
          "Helpful (<span>" + r.helpful + "</span>)</button>" +
        "</div>" +
      "</article>"
    );
  }

  /* ---------- Gallery behaviour ---------- */
  function bindGallery() {
    const main = $("#galMain");
    const img = $("#galImage");
    const zoom = $("#galZoom");
    const thumbs = $("#galThumbs");

    function setImage(i) {
      sel.image = (i + product.images.length) % product.images.length;
      img.style.opacity = "0";
      setTimeout(() => {
        img.setAttribute("data-fallback", product.fallbacks[sel.image]);
        img.src = product.images[sel.image];
        zoom.style.backgroundImage = "url(" + product.images[sel.image] + ")";
        img.style.opacity = "1";
      }, 120);
      $$(".gal-thumb", thumbs).forEach((t, n) => t.classList.toggle("active", n === sel.image));
    }

    zoom.style.backgroundImage = "url(" + product.images[0] + ")";

    thumbs.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-img]");
      if (btn) setImage(parseInt(btn.getAttribute("data-img"), 10));
    });

    /* hover zoom (pointer devices only) */
    if (window.matchMedia("(hover: hover)").matches) {
      main.addEventListener("mouseenter", () => main.classList.add("zooming"));
      main.addEventListener("mouseleave", () => main.classList.remove("zooming"));
      main.addEventListener("mousemove", (e) => {
        const r = main.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * 100;
        const y = ((e.clientY - r.top) / r.height) * 100;
        zoom.style.backgroundPosition = x + "% " + y + "%";
      });
    }

    /* lightbox */
    const lb = $("#lightbox");
    const lbImg = $("#lbImage");
    const openLb = () => {
      lbImg.src = product.images[sel.image];
      lb.classList.add("open");
      document.body.classList.add("no-scroll");
    };
    const closeLb = () => {
      lb.classList.remove("open");
      document.body.classList.remove("no-scroll");
    };
    main.addEventListener("click", openLb);
    $("#lbClose").addEventListener("click", closeLb);
    lb.addEventListener("click", (e) => { if (e.target === lb) closeLb(); });
    $("#lbPrev").addEventListener("click", (e) => { e.stopPropagation(); setImage(sel.image - 1); lbImg.src = product.images[sel.image]; });
    $("#lbNext").addEventListener("click", (e) => { e.stopPropagation(); setImage(sel.image + 1); lbImg.src = product.images[sel.image]; });
    document.addEventListener("keydown", (e) => {
      if (!lb.classList.contains("open")) return;
      if (e.key === "Escape") closeLb();
      if (e.key === "ArrowLeft") { setImage(sel.image - 1); lbImg.src = product.images[sel.image]; }
      if (e.key === "ArrowRight") { setImage(sel.image + 1); lbImg.src = product.images[sel.image]; }
    });
  }

  /* ---------- Buy box behaviour ---------- */
  function bindBuyBox() {
    const colorRow = $("#colorRow");
    if (colorRow) {
      colorRow.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-color]");
        if (!btn) return;
        sel.color = btn.getAttribute("data-color");
        $$(".opt-pill", colorRow).forEach((b) => b.classList.toggle("active", b === btn));
        $("#colorChosen").textContent = sel.color;
      });
    }

    const sizeRow = $("#sizeRow");
    if (sizeRow) {
      sizeRow.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-size]");
        if (!btn) return;
        sel.size = btn.getAttribute("data-size");
        $$(".opt-pill", sizeRow).forEach((b) => b.classList.toggle("active", b === btn));
        $("#sizeChosen").textContent = sel.size;
      });
    }

    const qtyWrap = $("#pdpQty");
    const qtyInput = $("#qtyInput");
    qtyWrap.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-step]");
      if (!btn) return;
      const step = parseInt(btn.getAttribute("data-step"), 10);
      const next = Math.max(1, Math.min(product.stock || 1, (parseInt(qtyInput.value, 10) || 1) + step));
      qtyInput.value = next;
      sel.qty = next;
    });
    qtyInput.addEventListener("change", () => {
      const next = Math.max(1, Math.min(product.stock || 1, parseInt(qtyInput.value, 10) || 1));
      qtyInput.value = next;
      sel.qty = next;
    });

    const addBtn = $("#addBtn");
    if (addBtn) {
      addBtn.addEventListener("click", () => {
        UI.withLoading(addBtn, UI.delay(380)).then(() => {
          const res = S.addToCart(product.id, { qty: sel.qty, color: sel.color, size: sel.size });
          UI.toast(res.message, { type: res.ok ? "success" : "error", title: res.ok ? "Added to cart" : "Couldn't add" });
          if (res.ok) C.bumpBadge("cartCount");
        });
      });
    }

    const buyBtn = $("#buyBtn");
    if (buyBtn) {
      buyBtn.addEventListener("click", () => {
        const res = S.addToCart(product.id, { qty: sel.qty, color: sel.color, size: sel.size });
        if (!res.ok) { UI.toast(res.message, { type: "error" }); return; }
        UI.withLoading(buyBtn, UI.delay(400)).then(() => { location.href = "checkout.html"; });
      });
    }

    const favBtn = $("#favBtn");
    favBtn.addEventListener("click", () => {
      const res = S.toggleWishlist(product.id);
      favBtn.setAttribute("aria-pressed", String(res.added));
      favBtn.style.color = res.added ? "var(--danger-500)" : "";
      UI.toast(res.message, { type: res.added ? "success" : "info" });
      if (res.added) C.bumpBadge("wishCount");
    });

    const pinBtn = $("#pinBtn");
    pinBtn.addEventListener("click", () => {
      const pin = $("#pinInput").value.trim();
      const out = $("#pinResult");
      if (!/^\d{6}$/.test(pin)) {
        out.textContent = "Please enter a valid 6-digit PIN code.";
        out.style.color = "var(--danger-500)";
        return;
      }
      UI.withLoading(pinBtn, UI.delay(600)).then(() => {
        const days = 2 + (parseInt(pin.slice(-1), 10) % 4);
        const eta = new Date(Date.now() + days * 86400000);
        out.innerHTML =
          "Delivery to <strong>" + pin + "</strong> by <strong>" +
          eta.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }) +
          "</strong> · Cash on delivery available";
        out.style.color = "var(--success-500)";
      });
    });
  }

  /* ---------- Tabs + reviews ---------- */
  function bindTabs() {
    const tabs = $("#tabs");
    tabs.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-tab]");
      if (!btn) return;
      const name = btn.getAttribute("data-tab");
      $$(".tab-btn", tabs).forEach((b) => b.classList.toggle("active", b === btn));
      $$(".tab-panel", tabs).forEach((p) => p.classList.toggle("active", p.getAttribute("data-panel") === name));
    });

    /* jump straight to reviews when arriving via #reviews */
    if (location.hash === "#reviews") {
      const revBtn = tabs.querySelector('[data-tab="reviews"]');
      if (revBtn) revBtn.click();
    }

    $("#writeReviewBtn").addEventListener("click", () => {
      const form = $("#reviewForm");
      form.classList.toggle("hide");
      if (!form.classList.contains("hide")) form.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    let picked = 0;
    const picker = $("#starPicker");
    picker.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-star]");
      if (!btn) return;
      picked = parseInt(btn.getAttribute("data-star"), 10);
      $$("button", picker).forEach((b, i) => b.classList.toggle("on", i < picked));
    });

    $("#reviewForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const form = e.target;
      const ok = UI.validateForm(form, { title: ["required"], body: ["required"] });
      if (!picked) { UI.toast("Pick a star rating first.", { type: "error" }); return; }
      if (!ok) return;

      const btn = form.querySelector('[type="submit"]');
      UI.withLoading(btn, UI.delay(600)).then(() => {
        const st = S.get();
        const review = {
          id: "own-" + Date.now(),
          name: st.user ? st.user.name : "You",
          rating: picked,
          title: form.title.value.trim(),
          body: form.body.value.trim(),
          date: new Date().toISOString().slice(0, 10),
          verified: true,
          helpful: 0,
        };
        $("#reviewList").insertAdjacentHTML("afterbegin", reviewHtml(review));
        form.reset();
        form.classList.add("hide");
        picked = 0;
        $$("button", picker).forEach((b) => b.classList.remove("on"));
        UI.toast("Thanks — your review is live.", { type: "success", title: "Review posted" });
      });
    });

    $("#reviewList").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-helpful]");
      if (!btn || btn.disabled) return;
      const span = btn.querySelector("span");
      span.textContent = parseInt(span.textContent, 10) + 1;
      btn.disabled = true;
      btn.style.color = "var(--brand-600)";
    });
  }

  /* ---------- Related + recent ---------- */
  function renderRails() {
    const related = S.relatedProducts(product, 8);
    if (related.length) {
      $("#relatedSection").hidden = false;
      C.renderRail($("#relatedRail"), related);
    }

    const recent = S.recentProducts(product.id);
    if (recent.length) {
      $("#recentSection").hidden = false;
      C.renderRail($("#recentRail"), recent.slice(0, 8));
    }
  }

  /* ---------- Not found ---------- */
  function renderNotFound() {
    $("#pdpMount").innerHTML = C.emptyState({
      icon: "search",
      title: "We couldn't find that product",
      message: "The link may be out of date or the item is no longer stocked.",
      ctaHref: "products.html",
      ctaText: "Browse all products",
    });
  }

  /* ---------- SEO ---------- */
  function injectSchema() {
    const ld = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.title,
      brand: { "@type": "Brand", name: product.brand },
      description: product.short,
      sku: "AUR-" + product.id,
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: product.rating,
        reviewCount: product.ratingCount,
      },
      offers: {
        "@type": "Offer",
        price: product.price,
        priceCurrency: "INR",
        availability: product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      },
    };
    const tag = document.createElement("script");
    tag.type = "application/ld+json";
    tag.textContent = JSON.stringify(ld);
    document.head.appendChild(tag);

    document.title = product.title + " — Aurora";
    const desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", product.short);
  }

  /* ---------- Init ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    global.AURORA_APP.boot({ active: "" });

    product = resolve();
    if (!product) { renderNotFound(); return; }

    sel.color = product.colors[0] || null;
    sel.size = product.sizes[0] || null;

    renderCrumb();
    renderPdp();
    renderTabs();
    bindGallery();
    bindBuyBox();
    bindTabs();
    renderRails();
    injectSchema();

    S.trackView(product.id);
    UI.observeReveals();
  });
})(window);
