/* ============================================================
   AURORA — Checkout
   Shipping form · payment options · order placement
   ============================================================ */
(function (global) {
  "use strict";

  const UI = global.AURORA_UI;
  const S = global.AURORA_STORE;
  const C = global.AURORA_COMPONENTS;
  const { $, $$, icon, escapeHtml, money } = UI;

  let payMethod = "card";

  /* ---------- Order summary ---------- */
  function summaryHtml(t) {
    const st = S.get();
    return (
      '<aside class="panel summary-card">' +
        '<div class="panel-head"><h3>Order summary</h3>' +
        '<a class="tiny" href="cart.html" style="color:var(--brand-600);font-weight:650">Edit</a></div>' +

        '<div id="miniItems">' +
          t.lines
            .map((l) =>
              '<div class="mini-item">' +
                '<img src="' + l.product.thumb + '" data-fallback="' + l.product.fallback + '" alt="" loading="lazy">' +
                '<div class="mi-body"><div class="mi-title">' + escapeHtml(l.product.title) + "</div>" +
                '<div class="mi-qty">Qty ' + l.qty +
                ([l.color, l.size].filter(Boolean).length ? " · " + escapeHtml([l.color, l.size].filter(Boolean).join(" · ")) : "") +
                "</div></div>" +
                '<div class="mi-price">' + money(l.lineTotal) + "</div>" +
              "</div>")
            .join("") +
        "</div>" +

        '<hr class="divider">' +

        '<div class="sum-row"><span>Subtotal</span><span>' + money(t.subtotal) + "</span></div>" +
        (t.discount > 0
          ? '<div class="sum-row discount"><span>Coupon (' + escapeHtml(st.coupon.code) + ")</span><span>− " + money(t.discount) + "</span></div>"
          : "") +
        '<div class="sum-row' + (t.shipping === 0 ? " free" : "") + '"><span>Delivery (' +
          (st.shipping === "express" ? "express" : "standard") + ")</span><span>" +
          (t.shipping === 0 ? "Free" : money(t.shipping)) + "</span></div>" +
        '<div class="sum-row"><span>GST (18%)</span><span>' + money(t.tax) + "</span></div>" +

        '<div class="sum-total"><span class="lbl">Total payable</span><span class="val">' + money(t.total) + "</span></div>" +

        (t.savings + t.discount > 0
          ? '<p class="tiny mt-2" style="color:var(--success-500);font-weight:650">You saved ' +
            money(t.savings + t.discount) + " on this order.</p>"
          : "") +

        '<button class="btn btn-primary btn-lg btn-block mt-3" id="placeOrderBtn">' +
          icon("lock") + "Place order · " + money(t.total) + "</button>" +

        '<div class="secure-note">' + icon("shield") + "Your details are encrypted and never stored on this device in plain text.</div>" +
      "</aside>"
    );
  }

  /* ---------- Shipping + payment forms ---------- */
  function formsHtml() {
    const st = S.get();
    const user = st.user || {};
    const saved = st.addresses.find((a) => a.isDefault) || st.addresses[0] || {};

    return (
      "<div>" +
        /* ---- Contact ---- */
        '<section class="panel mb-3">' +
          '<div class="panel-head"><h3>Contact details</h3>' +
            (st.user ? '<span class="badge badge-success">Signed in</span>' :
              '<a class="tiny" href="login.html?next=checkout.html" style="color:var(--brand-600);font-weight:650">Sign in</a>') +
          "</div>" +
          '<div class="form-row">' +
            '<div class="field"><label for="ckName">Full name <span class="req">*</span></label>' +
              '<input class="input" id="ckName" name="name" value="' + escapeHtml(saved.name || user.name || "") + '" autocomplete="name" placeholder="Your full name">' +
              '<span class="field-error"></span></div>' +
            '<div class="field"><label for="ckPhone">Mobile number <span class="req">*</span></label>' +
              '<input class="input" id="ckPhone" name="phone" value="' + escapeHtml(saved.phone || user.phone || "") + '" inputmode="numeric" autocomplete="tel" placeholder="10-digit mobile number">' +
              '<span class="field-error"></span></div>' +
          "</div>" +
          '<div class="field"><label for="ckEmail">Email address <span class="req">*</span></label>' +
            '<input class="input" id="ckEmail" name="email" value="' + escapeHtml(user.email || "") + '" autocomplete="email" placeholder="you@example.com">' +
            '<span class="field-error"></span></div>' +
        "</section>" +

        /* ---- Shipping ---- */
        '<section class="panel mb-3">' +
          '<div class="panel-head"><h3>Shipping address</h3>' + icon("mapPin") + "</div>" +
          '<div class="field"><label for="ckLine1">Address line 1 <span class="req">*</span></label>' +
            '<input class="input" id="ckLine1" name="line1" value="' + escapeHtml(saved.line1 || "") + '" autocomplete="address-line1" placeholder="House / flat number, building, street">' +
            '<span class="field-error"></span></div>' +
          '<div class="field"><label for="ckLine2">Address line 2</label>' +
            '<input class="input" id="ckLine2" name="line2" value="' + escapeHtml(saved.line2 || "") + '" autocomplete="address-line2" placeholder="Landmark, area (optional)"></div>' +
          '<div class="form-row">' +
            '<div class="field"><label for="ckCity">City <span class="req">*</span></label>' +
              '<input class="input" id="ckCity" name="city" value="' + escapeHtml(saved.city || "") + '" autocomplete="address-level2" placeholder="City">' +
              '<span class="field-error"></span></div>' +
            '<div class="field"><label for="ckState">State <span class="req">*</span></label>' +
              '<select class="select" id="ckState" name="state">' + stateOptions(saved.state) + "</select>" +
              '<span class="field-error"></span></div>' +
          "</div>" +
          '<div class="form-row">' +
            '<div class="field"><label for="ckPin">PIN code <span class="req">*</span></label>' +
              '<input class="input" id="ckPin" name="pin" value="' + escapeHtml(saved.pin || "") + '" inputmode="numeric" maxlength="6" autocomplete="postal-code" placeholder="6-digit PIN">' +
              '<span class="field-error"></span></div>' +
            '<div class="field"><label for="ckType">Address type</label>' +
              '<select class="select" id="ckType" name="type">' +
                '<option value="Home">Home (9am – 9pm delivery)</option>' +
                '<option value="Work">Work (10am – 6pm delivery)</option>' +
              "</select></div>" +
          "</div>" +
          '<label class="checkbox mt-1"><input type="checkbox" id="ckSave" checked>' +
            "<span>Save this address for faster checkout next time</span></label>" +
        "</section>" +

        /* ---- Payment ---- */
        '<section class="panel">' +
          '<div class="panel-head"><h3>Payment method</h3>' + icon("card") + "</div>" +

          payOption("card", "card", "Credit / Debit card", "Demo only — use the test number below", true) +
          '<div class="pay-fields" data-fields="card">' +
            '<div class="demo-note">' + icon("info") +
              "<span>Nothing here is processed. Use the test card <strong>4242 4242 4242 4242</strong>, " +
              "any future expiry and any CVV. <strong>Never enter a real card number.</strong></span></div>" +
            '<div class="field"><label for="cardNum">Test card number</label>' +
              '<input class="input" id="cardNum" name="cardNum" inputmode="numeric" maxlength="19" ' +
                'autocomplete="off" data-lpignore="true" placeholder="4242 4242 4242 4242">' +
              '<span class="field-error"></span></div>' +
            '<div class="form-row">' +
              '<div class="field"><label for="cardExp">Expiry</label>' +
                '<input class="input" id="cardExp" name="cardExp" maxlength="5" autocomplete="off" ' +
                  'data-lpignore="true" placeholder="12/34">' +
                '<span class="field-error"></span></div>' +
              '<div class="field"><label for="cardCvv">CVV</label>' +
                '<input class="input" id="cardCvv" name="cardCvv" inputmode="numeric" maxlength="4" ' +
                  'autocomplete="off" data-lpignore="true" placeholder="123">' +
                '<span class="field-error"></span></div>' +
            "</div>" +
          "</div>" +

          payOption("upi", "wallet", "UPI", "Demo only — no payment request is raised") +
          '<div class="pay-fields" data-fields="upi">' +
            '<div class="field"><label for="upiId">UPI ID (demo)</label>' +
              '<input class="input" id="upiId" name="upiId" autocomplete="off" placeholder="demo@upi">' +
              '<span class="field-error"></span></div>' +
          "</div>" +

          payOption("netbanking", "box", "Net banking", "All major Indian banks supported") +
          '<div class="pay-fields" data-fields="netbanking">' +
            '<div class="field"><label for="bank">Select your bank</label>' +
              '<select class="select" id="bank" name="bank">' +
                ["HDFC Bank", "ICICI Bank", "State Bank of India", "Axis Bank", "Kotak Mahindra", "Punjab National Bank"]
                  .map((b) => "<option>" + b + "</option>").join("") +
              "</select></div>" +
          "</div>" +

          payOption("cod", "cash", "Cash on delivery", "Pay in cash when your order arrives") +
          '<div class="pay-fields" data-fields="cod">' +
            '<p class="tiny muted">A ₹49 handling fee may apply on cash orders above ₹20,000. ' +
            "Please keep exact change ready for the delivery partner.</p>" +
          "</div>" +
        "</section>" +
      "</div>"
    );
  }

  function payOption(value, ico, title, sub, checked) {
    return (
      '<label class="pay-option' + (checked ? " selected" : "") + '" data-pay="' + value + '">' +
        '<input type="radio" name="payment" value="' + value + '"' + (checked ? " checked" : "") + ">" +
        '<span class="pay-ico">' + icon(ico) + "</span>" +
        '<span class="pay-text"><strong>' + escapeHtml(title) + "</strong><span>" + escapeHtml(sub) + "</span></span>" +
      "</label>"
    );
  }

  function stateOptions(selected) {
    const states = [
      "Andhra Pradesh", "Assam", "Bihar", "Chandigarh", "Delhi", "Goa", "Gujarat", "Haryana",
      "Himachal Pradesh", "Jammu & Kashmir", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh",
      "Maharashtra", "Odisha", "Punjab", "Rajasthan", "Tamil Nadu", "Telangana", "Uttar Pradesh",
      "Uttarakhand", "West Bengal",
    ];
    return (
      '<option value="">Select state</option>' +
      states.map((s) => '<option value="' + s + '"' + (s === selected ? " selected" : "") + ">" + s + "</option>").join("")
    );
  }

  /* ---------- Render ---------- */
  function render() {
    const t = S.totals();
    const mount = $("#checkoutMount");

    if (!t.lines.length) {
      mount.innerHTML = C.emptyState({
        icon: "cart",
        title: "There's nothing to check out",
        message: "Add a product to your cart and you'll be able to complete your order here.",
        ctaHref: "products.html",
        ctaText: "Browse products",
      });
      return;
    }

    mount.innerHTML = '<div class="checkout-layout">' + formsHtml() + summaryHtml(t) + "</div>";
    bind();
  }

  /* ---------- Events ---------- */
  function bind() {
    /* payment selection */
    $$(".pay-option").forEach((opt) => {
      opt.addEventListener("click", () => {
        payMethod = opt.getAttribute("data-pay");
        $$(".pay-option").forEach((o) => o.classList.toggle("selected", o === opt));
        opt.querySelector("input").checked = true;
        $$(".pay-fields").forEach((f) => {
          f.style.display = f.getAttribute("data-fields") === payMethod ? "block" : "none";
        });
      });
    });
    $$(".pay-fields").forEach((f) => {
      f.style.display = f.getAttribute("data-fields") === payMethod ? "block" : "none";
    });

    /* input masks */
    const cardNum = $("#cardNum");
    if (cardNum) {
      cardNum.addEventListener("input", () => {
        const digits = cardNum.value.replace(/\D/g, "").slice(0, 16);
        cardNum.value = digits.replace(/(.{4})/g, "$1 ").trim();
      });
    }
    const cardExp = $("#cardExp");
    if (cardExp) {
      cardExp.addEventListener("input", () => {
        let v = cardExp.value.replace(/\D/g, "").slice(0, 4);
        if (v.length > 2) v = v.slice(0, 2) + "/" + v.slice(2);
        cardExp.value = v;
      });
    }
    const pin = $("#ckPin");
    if (pin) pin.addEventListener("input", () => { pin.value = pin.value.replace(/\D/g, "").slice(0, 6); });
    const phone = $("#ckPhone");
    if (phone) phone.addEventListener("input", () => { phone.value = phone.value.replace(/\D/g, "").slice(0, 10); });

    /* live validation on blur */
    const rules = {
      ckName: ["required"], ckPhone: ["phone"], ckEmail: ["email"],
      ckLine1: ["required"], ckCity: ["required"], ckState: ["required"], ckPin: ["pin"],
    };
    Object.keys(rules).forEach((id) => {
      const node = $("#" + id);
      if (node) node.addEventListener("blur", () => UI.validateField(node, rules[id]));
    });

    $("#placeOrderBtn").addEventListener("click", placeOrder);
  }

  function validateAll() {
    const rules = {
      ckName: ["required"], ckPhone: ["phone"], ckEmail: ["email"],
      ckLine1: ["required"], ckCity: ["required"], ckState: ["required"], ckPin: ["pin"],
    };
    let ok = true;
    let firstBad = null;
    Object.keys(rules).forEach((id) => {
      const node = $("#" + id);
      if (!node) return;
      if (!UI.validateField(node, rules[id])) {
        ok = false;
        if (!firstBad) firstBad = node;
      }
    });

    if (payMethod === "card") {
      [["cardNum", ["card"]], ["cardExp", ["required"]], ["cardCvv", ["cvv"]]].forEach(([id, r]) => {
        const node = $("#" + id);
        if (node && !UI.validateField(node, r)) { ok = false; if (!firstBad) firstBad = node; }
      });
    }
    if (payMethod === "upi") {
      const node = $("#upiId");
      if (node && !UI.validateField(node, ["upi"])) { ok = false; if (!firstBad) firstBad = node; }
    }

    if (firstBad) {
      firstBad.scrollIntoView({ behavior: "smooth", block: "center" });
      firstBad.focus({ preventScroll: true });
    }
    return ok;
  }

  function placeOrder() {
    const btn = $("#placeOrderBtn");

    if (!validateAll()) {
      UI.toast("Please fix the highlighted fields before continuing.", {
        type: "error", title: "Almost there",
      });
      return;
    }

    $("#step3").classList.add("active");

    const address = {
      name: $("#ckName").value.trim(),
      phone: $("#ckPhone").value.trim(),
      email: $("#ckEmail").value.trim(),
      line1: $("#ckLine1").value.trim(),
      line2: $("#ckLine2").value.trim(),
      city: $("#ckCity").value.trim(),
      state: $("#ckState").value,
      pin: $("#ckPin").value.trim(),
      type: $("#ckType").value,
    };

    const paymentLabels = {
      card: "Card ending " + ($("#cardNum") ? $("#cardNum").value.replace(/\s/g, "").slice(-4) : "••••"),
      upi: "UPI · " + ($("#upiId") ? $("#upiId").value.trim() : ""),
      netbanking: "Net banking · " + ($("#bank") ? $("#bank").value : ""),
      cod: "Cash on delivery",
    };

    UI.withLoading(btn, UI.delay(1200)).then(() => {
      if ($("#ckSave").checked) {
        S.saveAddress(Object.assign({ isDefault: true }, address));
      }
      if (!S.isLoggedIn()) {
        S.register({ name: address.name, email: address.email, phone: address.phone });
      }

      const order = S.placeOrder({
        address,
        payment: { method: payMethod, label: paymentLabels[payMethod] },
      });

      if (!order) {
        UI.toast("Something went wrong placing your order.", { type: "error" });
        return;
      }
      location.href = "order-confirmation.html?order=" + encodeURIComponent(order.id);
    });
  }

  /* ---------- Init ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    global.AURORA_APP.boot({ active: "" });
    render();
  });
})(window);
