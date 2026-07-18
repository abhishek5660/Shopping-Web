/* ============================================================
   AURORA — Cart page
   Quantity management · coupons · shipping · totals
   ============================================================ */
(function (global) {
  "use strict";

  const UI = global.AURORA_UI;
  const S = global.AURORA_STORE;
  const C = global.AURORA_COMPONENTS;
  const DATA = global.AURORA_DATA;
  const { $, $$, icon, escapeHtml, money } = UI;

  /* ---------- Line item ---------- */
  function lineHtml(l) {
    const p = l.product;
    const variant = [l.color, l.size].filter(Boolean).join(" · ");
    const low = p.stock <= 10;

    return (
      '<div class="line-item" data-key="' + escapeHtml(l.key) + '">' +
        '<a href="product.html?id=' + p.id + '"><img class="li-img" src="' + p.thumb +
          '" data-fallback="' + p.fallback + '" alt="' + escapeHtml(p.title) + '" loading="lazy"></a>' +
        "<div>" +
          '<a class="li-title" href="product.html?id=' + p.id + '">' + escapeHtml(p.title) + "</a>" +
          '<div class="li-sub">' + escapeHtml(p.brand) + (variant ? " · " + escapeHtml(variant) : "") + "</div>" +
          (low ? '<div class="tiny mt-1"><span class="badge badge-low">Only ' + p.stock + " left</span></div>" : "") +
          '<div class="li-actions">' +
            '<div class="qty">' +
              '<button data-qstep="-1" aria-label="Decrease quantity">−</button>' +
              '<input type="number" value="' + l.qty + '" min="1" max="' + p.stock + '" aria-label="Quantity for ' + escapeHtml(p.title) + '">' +
              '<button data-qstep="1" aria-label="Increase quantity">+</button>' +
            "</div>" +
            '<button class="li-link" data-move>' + icon("heart") + "Save for later</button>" +
            '<button class="li-link" data-remove>' + icon("trash") + "Remove</button>" +
          "</div>" +
        "</div>" +
        '<div style="text-align:right">' +
          '<div class="price"><span class="now">' + money(l.lineTotal) + "</span></div>" +
          (p.mrp > p.price
            ? '<div class="tiny faint" style="text-decoration:line-through">' + money(p.mrp * l.qty) + "</div>"
            : "") +
          '<div class="tiny faint">' + money(p.price) + " each</div>" +
        "</div>" +
      "</div>"
    );
  }

  /* ---------- Summary ---------- */
  function summaryHtml(t) {
    const st = S.get();
    const cfg = DATA.config;
    const pct = Math.min(100, Math.round(((cfg.freeShippingThreshold - t.toFreeShipping) / cfg.freeShippingThreshold) * 100));

    return (
      '<aside class="panel summary-card">' +
        "<h3>Order summary</h3>" +

        '<div class="ship-progress">' +
          '<div class="ship-track"><div class="ship-fill" style="width:' + pct + '%"></div></div>' +
          '<p class="ship-msg">' +
            (t.toFreeShipping > 0 && st.shipping !== "express"
              ? "Add <strong>" + money(t.toFreeShipping) + "</strong> more for free delivery."
              : "<strong>Free delivery unlocked.</strong> Nice one.") +
          "</p>" +
        "</div>" +

        '<hr class="divider">' +

        (st.coupon
          ? '<div class="coupon-applied"><span>' + icon("tag") + " " + escapeHtml(st.coupon.code) + " applied</span>" +
            '<button id="removeCoupon" aria-label="Remove coupon">' + icon("close") + "</button></div>"
          : '<div class="coupon-row">' +
            '<input class="input" id="couponInput" placeholder="Coupon code" aria-label="Coupon code">' +
            '<button class="btn btn-soft" id="applyCoupon">Apply</button></div>' +
            '<p class="coupon-hint">Try <strong>AURORA10</strong>, <strong>WELCOME500</strong> or <strong>FESTIVE20</strong>.</p>') +

        '<hr class="divider">' +

        '<div class="field"><span class="label">Delivery speed</span>' +
          '<label class="radio mb-1"><input type="radio" name="ship" value="standard"' +
            (st.shipping === "standard" ? " checked" : "") + ">" +
            "<span><strong>Standard</strong> · 3–5 days · " +
            (t.subtotal >= cfg.freeShippingThreshold ? "Free" : money(cfg.shippingFee)) + "</span></label>" +
          '<label class="radio"><input type="radio" name="ship" value="express"' +
            (st.shipping === "express" ? " checked" : "") + ">" +
            "<span><strong>Express</strong> · 2 days · " + money(cfg.expressFee) + "</span></label>" +
        "</div>" +

        '<hr class="divider">' +

        '<div class="sum-row"><span>Subtotal (' + t.count + " item" + (t.count === 1 ? "" : "s") + ")</span><span>" + money(t.subtotal) + "</span></div>" +
        (t.savings > 0 ? '<div class="sum-row discount"><span>Catalogue savings</span><span>− ' + money(t.savings) + "</span></div>" : "") +
        (t.discount > 0 ? '<div class="sum-row discount"><span>Coupon discount</span><span>− ' + money(t.discount) + "</span></div>" : "") +
        '<div class="sum-row' + (t.shipping === 0 ? " free" : "") + '"><span>Delivery</span><span>' +
          (t.shipping === 0 ? "Free" : money(t.shipping)) + "</span></div>" +
        '<div class="sum-row"><span>GST (18%)</span><span>' + money(t.tax) + "</span></div>" +

        '<div class="sum-total"><span class="lbl">Total</span><span class="val">' + money(t.total) + "</span></div>" +

        '<a class="btn btn-primary btn-lg btn-block mt-3" href="checkout.html">' +
          icon("lock") + "Proceed to checkout</a>" +
        '<a class="btn btn-ghost btn-block mt-2" href="products.html">Continue shopping</a>' +

        '<div class="secure-note">' + icon("shield") + "Secure 256-bit encrypted checkout</div>" +
      "</aside>"
    );
  }

  /* ---------- Render ---------- */
  function render() {
    const t = S.totals();
    const mount = $("#cartMount");
    const clearBtn = $("#clearCartBtn");

    if (!t.lines.length) {
      clearBtn.classList.add("hide");
      $("#cartSub").textContent = "Your cart is waiting to be filled.";
      mount.innerHTML = C.emptyState({
        icon: "cart",
        title: "Your cart is empty",
        message: "Once you add something, it'll stay here — even if you close the tab.",
        ctaHref: "products.html",
        ctaText: "Start shopping",
      });
      renderSuggestions(mount);
      return;
    }

    clearBtn.classList.remove("hide");
    $("#cartSub").textContent =
      t.count + " item" + (t.count === 1 ? "" : "s") + " in your cart · you're saving " + money(t.savings + t.discount);

    mount.innerHTML =
      '<div class="cart-layout">' +
        '<section class="panel">' +
          '<div class="panel-head"><h3>Items</h3>' +
          '<span class="tiny faint">Prices include all taxes</span></div>' +
          t.lines.map(lineHtml).join("") +
        "</section>" +
        summaryHtml(t) +
      "</div>" +
      '<section class="section-sm" id="crossSell"></section>';

    renderSuggestions($("#crossSell"));
    bindLines();
    bindSummary();
  }

  function renderSuggestions(mount) {
    const inCart = new Set(S.get().cart.map((c) => c.id));
    const picks = DATA.products
      .filter((p) => p.inStock && !inCart.has(p.id))
      .sort((a, b) => b.rating * b.sold - a.rating * a.sold)
      .slice(0, 4);

    const wrap = UI.el("div");
    wrap.innerHTML =
      '<div class="section-head"><div><span class="eyebrow">Popular right now</span>' +
      "<h2>You might also like</h2></div></div>" +
      '<div class="grid-products" id="suggestGrid"></div>';
    mount.appendChild(wrap);
    C.renderGrid(wrap.querySelector("#suggestGrid"), picks);
  }

  /* ---------- Events ---------- */
  function bindLines() {
    const section = $(".cart-layout");

    section.addEventListener("click", (e) => {
      const row = e.target.closest("[data-key]");
      if (!row) return;
      const key = row.getAttribute("data-key");

      const stepBtn = e.target.closest("[data-qstep]");
      if (stepBtn) {
        const input = row.querySelector('input[type="number"]');
        const step = parseInt(stepBtn.getAttribute("data-qstep"), 10);
        S.updateQty(key, (parseInt(input.value, 10) || 1) + step);
        render();
        return;
      }

      if (e.target.closest("[data-remove]")) {
        const line = S.cartLines().find((l) => l.key === key);
        S.removeFromCart(key);
        UI.toast((line ? line.product.title : "Item") + " removed from cart.", { type: "info" });
        render();
        return;
      }

      if (e.target.closest("[data-move]")) {
        const line = S.cartLines().find((l) => l.key === key);
        if (line) {
          if (!S.inWishlist(line.product.id)) S.toggleWishlist(line.product.id);
          S.removeFromCart(key);
          UI.toast("Moved to your wishlist.", { type: "success" });
          render();
        }
      }
    });

    section.addEventListener("change", (e) => {
      const input = e.target.closest('input[type="number"]');
      if (!input) return;
      const row = input.closest("[data-key]");
      S.updateQty(row.getAttribute("data-key"), input.value);
      render();
    });
  }

  function bindSummary() {
    const applyBtn = $("#applyCoupon");
    if (applyBtn) {
      applyBtn.addEventListener("click", () => {
        const code = $("#couponInput").value;
        if (!code.trim()) { UI.toast("Enter a coupon code first.", { type: "error" }); return; }
        UI.withLoading(applyBtn, UI.delay(420)).then(() => {
          const res = S.applyCoupon(code);
          UI.toast(res.message, { type: res.ok ? "success" : "error", title: res.ok ? "Coupon applied" : "Coupon rejected" });
          if (res.ok) render();
        });
      });
      $("#couponInput").addEventListener("keydown", (e) => {
        if (e.key === "Enter") { e.preventDefault(); applyBtn.click(); }
      });
    }

    const removeBtn = $("#removeCoupon");
    if (removeBtn) {
      removeBtn.addEventListener("click", () => {
        S.removeCoupon();
        UI.toast("Coupon removed.", { type: "info" });
        render();
      });
    }

    $$('input[name="ship"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        S.setShipping(radio.value);
        render();
      });
    });
  }

  /* ---------- Init ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    global.AURORA_APP.boot({ active: "" });
    render();

    $("#clearCartBtn").addEventListener("click", () => {
      UI.modal({
        title: "Clear your cart?",
        body: "<p class='muted'>This removes every item. Anything saved to your wishlist stays there.</p>",
        confirmText: "Clear cart",
        danger: true,
      }).then((yes) => {
        if (!yes) return;
        S.clearCart();
        UI.toast("Cart cleared.", { type: "info" });
        render();
      });
    });
  });
})(window);
