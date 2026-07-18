/* ============================================================
   AURORA — Order confirmation
   ============================================================ */
(function (global) {
  "use strict";

  const UI = global.AURORA_UI;
  const S = global.AURORA_STORE;
  const C = global.AURORA_COMPONENTS;
  const DATA = global.AURORA_DATA;
  const { $, icon, escapeHtml, money } = UI;

  function trackHtml(order) {
    const steps = [
      { key: "confirmed", label: "Order confirmed", sub: UI.dateLabel(order.placedAt), ico: "checkCircle" },
      { key: "packed", label: "Packed", sub: "Within 24 hours", ico: "package" },
      { key: "shipped", label: "Shipped", sub: "You'll get a tracking link", ico: "truck" },
      { key: "delivered", label: "Delivered", sub: "By " + UI.dateLabel(order.eta), ico: "home" },
    ];
    return (
      '<div class="track-bar">' +
      steps
        .map((s, i) =>
          '<div class="track-step ' + (i === 0 ? "done" : i === 1 ? "current" : "") + '">' +
            '<span class="track-dot">' + icon(s.ico) + "</span>" +
            "<div><strong>" + s.label + "</strong><span>" + s.sub + "</span></div>" +
          "</div>")
        .join("") +
      "</div>"
    );
  }

  function render(order) {
    const mount = $("#confirmMount");

    if (!order) {
      mount.innerHTML = C.emptyState({
        icon: "package",
        title: "No recent order found",
        message: "Once you complete a purchase, your confirmation and tracking will appear here.",
        ctaHref: "products.html",
        ctaText: "Start shopping",
      });
      return;
    }

    const addr = order.address;

    mount.innerHTML =
      '<div class="confirm-wrap">' +
        '<div class="confirm-ico">' + icon("checkCircle") + "</div>" +
        "<h1>Thank you, " + escapeHtml(addr.name.split(" ")[0]) + "!</h1>" +
        "<p>Your order is confirmed. We've emailed the receipt to <strong>" +
          escapeHtml(addr.email) + "</strong> and will notify you the moment it ships.</p>" +

        '<div class="order-code"><span>Order ' + escapeHtml(order.id) + "</span>" +
          '<button id="copyOrder" aria-label="Copy order number">' + icon("copy") + "</button></div>" +

        trackHtml(order) +
      "</div>" +

      '<div class="cart-layout mt-4">' +

        '<section class="panel">' +
          '<div class="panel-head"><h3>Items in this order</h3>' +
          '<span class="badge badge-success">' + order.items.length + " item" + (order.items.length === 1 ? "" : "s") + "</span></div>" +
          order.items
            .map((it) =>
              '<div class="line-item">' +
                '<a href="product.html?id=' + it.id + '"><img class="li-img" src="' + it.thumb +
                  '" data-fallback="' + (it.fallback || "") + '" alt="" loading="lazy"></a>' +
                "<div><a class=\"li-title\" href=\"product.html?id=" + it.id + '">' + escapeHtml(it.title) + "</a>" +
                '<div class="li-sub">Qty ' + it.qty +
                  ([it.color, it.size].filter(Boolean).length ? " · " + escapeHtml([it.color, it.size].filter(Boolean).join(" · ")) : "") +
                "</div></div>" +
                '<div style="text-align:right"><div class="price"><span class="now">' +
                  money(it.price * it.qty) + "</span></div></div>" +
              "</div>")
            .join("") +

          '<hr class="divider">' +

          '<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr))">' +
            "<div><h4 class=\"tiny faint mb-1\" style=\"text-transform:uppercase;letter-spacing:.1em\">Delivering to</h4>" +
              "<p class=\"tiny\"><strong>" + escapeHtml(addr.name) + "</strong><br>" +
              escapeHtml(addr.line1) + (addr.line2 ? "<br>" + escapeHtml(addr.line2) : "") + "<br>" +
              escapeHtml(addr.city) + ", " + escapeHtml(addr.state) + " " + escapeHtml(addr.pin) + "<br>" +
              "Phone: " + escapeHtml(addr.phone) + "</p></div>" +
            "<div><h4 class=\"tiny faint mb-1\" style=\"text-transform:uppercase;letter-spacing:.1em\">Payment</h4>" +
              '<p class="tiny">' + escapeHtml(order.payment.label) + "<br>" +
              (order.payment.method === "cod" ? "Pay on delivery" : "Payment received") + "</p></div>" +
            "<div><h4 class=\"tiny faint mb-1\" style=\"text-transform:uppercase;letter-spacing:.1em\">Delivery</h4>" +
              '<p class="tiny">' + (order.shippingMode === "express" ? "Express (2 days)" : "Standard (3–5 days)") +
              "<br>Arrives by " + UI.dateLabel(order.eta) + "</p></div>" +
          "</div>" +
        "</section>" +

        '<aside class="panel summary-card">' +
          "<h3>Payment summary</h3>" +
          '<div class="sum-row"><span>Subtotal</span><span>' + money(order.totals.subtotal) + "</span></div>" +
          (order.totals.discount > 0
            ? '<div class="sum-row discount"><span>Coupon' + (order.coupon ? " (" + escapeHtml(order.coupon) + ")" : "") +
              "</span><span>− " + money(order.totals.discount) + "</span></div>"
            : "") +
          '<div class="sum-row' + (order.totals.shipping === 0 ? " free" : "") + '"><span>Delivery</span><span>' +
            (order.totals.shipping === 0 ? "Free" : money(order.totals.shipping)) + "</span></div>" +
          '<div class="sum-row"><span>GST (18%)</span><span>' + money(order.totals.tax) + "</span></div>" +
          '<div class="sum-total"><span class="lbl">Total paid</span><span class="val">' + money(order.totals.total) + "</span></div>" +

          '<a class="btn btn-primary btn-block mt-3" href="account.html#orders">' + icon("package") + "Track this order</a>" +
          '<a class="btn btn-ghost btn-block mt-2" href="products.html">Continue shopping</a>' +
          '<button class="btn btn-ghost btn-block mt-2" id="printBtn">' + icon("copy") + "Print receipt</button>" +

          '<div class="secure-note">' + icon("refresh") + "Free returns within 30 days of delivery</div>" +
        "</aside>" +
      "</div>";

    /* copy order id */
    $("#copyOrder").addEventListener("click", () => {
      const done = () => UI.toast("Order number copied.", { type: "success", duration: 1800 });
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(order.id).then(done, () => UI.toast("Couldn't copy — select it manually.", { type: "error" }));
      } else {
        const ta = document.createElement("textarea");
        ta.value = order.id;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); done(); } catch (e) { /* noop */ }
        ta.remove();
      }
    });

    $("#printBtn").addEventListener("click", () => window.print());

    /* cross-sell */
    const bought = new Set(order.items.map((i) => i.id));
    const also = DATA.products
      .filter((p) => !bought.has(p.id) && p.inStock)
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 8);
    if (also.length) {
      $("#alsoSection").hidden = false;
      C.renderRail($("#alsoRail"), also);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    global.AURORA_APP.boot({ active: "" });
    const id = UI.param("order");
    const order = (id && S.getOrder(id)) || S.lastOrder();
    render(order);

    if (order) {
      UI.toast("Order " + order.id + " placed successfully.", {
        type: "success", title: "Order confirmed", duration: 5000,
      });
    }
  });
})(window);
