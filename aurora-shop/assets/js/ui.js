/* ============================================================
   AURORA — UI utilities
   Icons · formatting · toasts · modals · helpers
   ============================================================ */
(function (global) {
  "use strict";

  const CFG = (global.AURORA_DATA && global.AURORA_DATA.config) || {
    locale: "en-IN", currency: "INR",
  };

  /* ---------- DOM helpers ---------- */
  const $  = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => {
        if (k === "class") node.className = attrs[k];
        else if (k === "html") node.innerHTML = attrs[k];
        else if (k === "text") node.textContent = attrs[k];
        else if (k.startsWith("on") && typeof attrs[k] === "function") {
          node.addEventListener(k.slice(2).toLowerCase(), attrs[k]);
        } else if (attrs[k] !== null && attrs[k] !== undefined) {
          node.setAttribute(k, attrs[k]);
        }
      });
    }
    (children || []).forEach((c) => node.appendChild(typeof c === "string" ? document.createTextNode(c) : c));
    return node;
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }

  function debounce(fn, wait) {
    let t;
    return function () {
      const args = arguments, ctx = this;
      clearTimeout(t);
      t = setTimeout(() => fn.apply(ctx, args), wait || 250);
    };
  }

  function throttle(fn, wait) {
    let last = 0, timer;
    return function () {
      const now = Date.now(), args = arguments, ctx = this;
      if (now - last >= wait) { last = now; fn.apply(ctx, args); }
      else {
        clearTimeout(timer);
        timer = setTimeout(() => { last = Date.now(); fn.apply(ctx, args); }, wait - (now - last));
      }
    };
  }

  /* ---------- URL params ---------- */
  function params() { return new URLSearchParams(location.search); }
  function param(key, fallback) {
    const v = params().get(key);
    return v === null ? (fallback === undefined ? null : fallback) : v;
  }

  /* ---------- Formatting ---------- */
  const money = (n) => {
    const v = Number(n) || 0;
    try {
      return new Intl.NumberFormat(CFG.locale, {
        style: "currency", currency: CFG.currency, maximumFractionDigits: 0,
      }).format(v);
    } catch (e) {
      return "₹" + Math.round(v).toLocaleString("en-IN");
    }
  };

  const num = (n) => (Number(n) || 0).toLocaleString(CFG.locale);

  function dateLabel(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return iso;
    return d.toLocaleDateString(CFG.locale, { day: "numeric", month: "short", year: "numeric" });
  }

  function timeAgo(iso) {
    const diff = Date.now() - new Date(iso).getTime();
    const days = Math.floor(diff / 86400000);
    if (days < 1) return "today";
    if (days === 1) return "yesterday";
    if (days < 30) return days + " days ago";
    const months = Math.floor(days / 30);
    if (months < 12) return months + (months === 1 ? " month ago" : " months ago");
    const years = Math.floor(months / 12);
    return years + (years === 1 ? " year ago" : " years ago");
  }

  /* ---------- Icons (feather-style, 24×24) ---------- */
  const ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    cart: '<circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/><path d="M2 3h3l2.4 12.2a2 2 0 0 0 2 1.6h8.3a2 2 0 0 0 2-1.6L21 7H6"/>',
    heart: '<path d="M20.3 5.3a5 5 0 0 0-7.1 0L12 6.6l-1.2-1.3a5 5 0 1 0-7.1 7.1L12 21l8.3-8.6a5 5 0 0 0 0-7.1z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>',
    sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.2M12 19.8V22M2 12h2.2M19.8 12H22M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M19.1 4.9l-1.6 1.6M6.5 17.5l-1.6 1.6"/>',
    moon: '<path d="M20.5 14.3A8.5 8.5 0 1 1 9.7 3.5a7 7 0 0 0 10.8 10.8z"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    star: '<path d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5-5.8-3-5.8 3 1.1-6.5L2.6 9.4l6.5-.9z"/>',
    check: '<path d="m4.5 12.5 5 5 10-11"/>',
    checkCircle: '<circle cx="12" cy="12" r="9.5"/><path d="m8 12.5 2.7 2.7L16 9.5"/>',
    alert: '<circle cx="12" cy="12" r="9.5"/><path d="M12 7.5v5M12 16.2v.1"/>',
    info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5.5M12 7.6v.1"/>',
    trash: '<path d="M3.5 6h17M9 6V4.2A1.2 1.2 0 0 1 10.2 3h3.6A1.2 1.2 0 0 1 15 4.2V6M18 6l-.8 13.1A2 2 0 0 1 15.2 21H8.8a2 2 0 0 1-2-1.9L6 6"/>',
    truck: '<path d="M2 6.5h11v10H2z"/><path d="M13 10h4l3 3.2v3.3h-7z"/><circle cx="6.5" cy="18.5" r="1.9"/><circle cx="17" cy="18.5" r="1.9"/>',
    shield: '<path d="M12 2.5 4.5 5.6v5.7c0 4.6 3.1 8.6 7.5 9.9 4.4-1.3 7.5-5.3 7.5-9.9V5.6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
    refresh: '<path d="M20.5 11a8.5 8.5 0 1 0-.9 5"/><path d="M21 4.5V11h-6.5"/>',
    tag: '<path d="M20.5 12.7 12.7 20.5a1.8 1.8 0 0 1-2.5 0l-6.7-6.7a1.8 1.8 0 0 1-.5-1.3V4.5a1.5 1.5 0 0 1 1.5-1.5h8a1.8 1.8 0 0 1 1.3.5l6.7 6.7a1.8 1.8 0 0 1 0 2.5z"/><circle cx="8" cy="8" r="1.4"/>',
    zap: '<path d="M13 2 4 13.5h6.5L11 22l9-11.5h-6.5z"/>',
    gift: '<rect x="2.5" y="8" width="19" height="4.5" rx="1"/><path d="M4.5 12.5V21h15v-8.5M12 8v13"/><path d="M12 8s-1-5-4-5a2.5 2.5 0 0 0 0 5zM12 8s1-5 4-5a2.5 2.5 0 0 1 0 5z"/>',
    package: '<path d="m12 2.8 8.5 4.4v9.6L12 21.2 3.5 16.8V7.2z"/><path d="m3.5 7.2 8.5 4.5 8.5-4.5M12 21.2v-9.5"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
    filter: '<path d="M3 5h18l-7 8.2V20l-4-2.2v-4.6z"/>',
    eye: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M10.6 6.1A9.9 9.9 0 0 1 12 6c6.4 0 10 6 10 6a17 17 0 0 1-3.2 3.9M6.2 8.1A17 17 0 0 0 2 12s3.6 6 10 6a9.6 9.6 0 0 0 3.9-.8"/><path d="M3 3l18 18"/>',
    mail: '<rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="m2.5 7.5 9.5 6 9.5-6"/>',
    lock: '<rect x="4.5" y="10.5" width="15" height="10.5" rx="2"/><path d="M8 10.5V7.2a4 4 0 0 1 8 0v3.3"/>',
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.4 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.4 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    mapPin: '<path d="M20 10.5c0 6-8 11.5-8 11.5s-8-5.5-8-11.5a8 8 0 1 1 16 0z"/><circle cx="12" cy="10.3" r="3"/>',
    card: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 9.8h19"/>',
    wallet: '<path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H19a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5.5A2.5 2.5 0 0 1 3 16.5z"/><path d="M16.5 12.2h.01M3 9.5h18"/>',
    cash: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
    settings: '<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1v.2a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-2.8-1.1l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 3.5 16H3.3a2 2 0 0 1 0-4h.1a1.6 1.6 0 0 0 1.1-2.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 10 5.5V5.3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 2.8 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0 1.1 2.7h.2a2 2 0 0 1 0 4h-.1a1.6 1.6 0 0 0-1.4 1z"/>',
    logout: '<path d="M15 17v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v2"/><path d="M20 12H9.5M17 8.5l3.5 3.5L17 15.5"/>',
    copy: '<rect x="8.5" y="8.5" width="12" height="12" rx="2"/><path d="M4.5 15.5A2 2 0 0 1 3.5 14V5a2 2 0 0 1 2-2h9a2 2 0 0 1 1.5.7"/>',
    thumbsUp: '<path d="M7 11v10H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1z"/><path d="M7 11 11 2a2.5 2.5 0 0 1 2.5 2.5V9h5.2a2 2 0 0 1 2 2.4l-1.4 7A2 2 0 0 1 17.3 20H7z"/>',
    zoom: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8.5v5M8.5 11h5"/>',
    home: '<path d="M3.5 10.5 12 3.2l8.5 7.3V20a1 1 0 0 1-1 1h-5v-6h-5v6h-5a1 1 0 0 1-1-1z"/>',
    box: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.3l3.4 2"/>',
    twitter: '<path d="M22 5.9a8 8 0 0 1-2.3.6 4 4 0 0 0 1.8-2.2 8 8 0 0 1-2.6 1A4 4 0 0 0 12 8.9a11.4 11.4 0 0 1-8.3-4.2 4 4 0 0 0 1.2 5.4 4 4 0 0 1-1.8-.5 4 4 0 0 0 3.2 4 4 4 0 0 1-1.8.1 4 4 0 0 0 3.7 2.8A8.1 8.1 0 0 1 2 18.1a11.4 11.4 0 0 0 6.2 1.8c7.4 0 11.5-6.2 11.5-11.5v-.5A8.2 8.2 0 0 0 22 5.9z"/>',
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.4" cy="6.6" r="1.1"/>',
    facebook: '<path d="M14.5 8.5H17V5h-2.5A4.5 4.5 0 0 0 10 9.5V12H7.5v3.5H10V22h3.5v-6.5H16l.5-3.5h-3V9.5a1 1 0 0 1 1-1z"/>',
    youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="m10.5 9.5 5 2.5-5 2.5z"/>',
    linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10.5V17M8 7.6v.1M12 17v-3.6a2 2 0 0 1 4 0V17"/>',
    sparkle: '<path d="M12 3l1.6 4.6L18 9.2l-4.4 1.6L12 15.4l-1.6-4.6L6 9.2l4.4-1.6z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    edit: '<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-3-3L5 17z"/>',
  };

  /* NOTE: width/height attributes give every icon an intrinsic size, so an icon
     dropped into a container with no CSS size rule renders at 20px instead of
     stretching to fill its parent. CSS rules still override these attributes. */
  function icon(name, cls) {
    const path = ICONS[name] || "";
    return (
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" ' +
      'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' +
      (cls ? ' class="' + cls + '"' : "") + ">" + path + "</svg>"
    );
  }

  function iconFilled(name, cls) {
    const path = ICONS[name] || "";
    return '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"' +
      (cls ? ' class="' + cls + '"' : "") + ">" + path + "</svg>";
  }

  /* ---------- Stars ---------- */
  function stars(rating, size) {
    let out = '<span class="stars"' + (size ? ' style="font-size:' + size + '"' : "") + ">";
    for (let i = 1; i <= 5; i++) {
      const filled = rating >= i - 0.25;
      out += '<svg viewBox="0 0 24 24" fill="' + (filled ? "currentColor" : "none") +
        '" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" class="' +
        (filled ? "" : "empty") + '">' + ICONS.star + "</svg>";
    }
    return out + "</span>";
  }

  /* ---------- Toasts ---------- */
  function toastStack() {
    let stack = $(".toast-stack");
    if (!stack) {
      stack = el("div", { class: "toast-stack", role: "status", "aria-live": "polite" });
      document.body.appendChild(stack);
    }
    return stack;
  }

  function toast(message, opts) {
    const o = Object.assign({ type: "success", title: "", duration: 3200 }, opts || {});
    const iconName = o.type === "error" ? "alert" : o.type === "info" ? "info" : "checkCircle";

    const node = el("div", { class: "toast " + o.type });
    node.innerHTML =
      '<span class="toast-icon">' + icon(iconName) + "</span>" +
      '<div class="toast-body">' +
      (o.title ? '<div class="toast-title">' + escapeHtml(o.title) + "</div>" : "") +
      '<div class="toast-msg">' + escapeHtml(message) + "</div>" +
      "</div>" +
      '<button class="toast-close" aria-label="Dismiss">' + icon("close") + "</button>";

    const close = () => {
      node.classList.add("hiding");
      setTimeout(() => node.remove(), 300);
    };
    node.querySelector(".toast-close").addEventListener("click", close);
    toastStack().appendChild(node);
    if (o.duration > 0) setTimeout(close, o.duration);
    return node;
  }

  /* ---------- Modal ---------- */
  function modal(opts) {
    const o = Object.assign({ title: "", body: "", confirmText: "Confirm", cancelText: "Cancel", danger: false }, opts || {});
    const back = el("div", { class: "modal-backdrop" });
    back.innerHTML =
      '<div class="modal" role="dialog" aria-modal="true">' +
      '<div class="modal-head"><h3>' + escapeHtml(o.title) + "</h3>" +
      '<button class="btn-icon btn-ghost" data-close aria-label="Close">' + icon("close") + "</button></div>" +
      '<div class="modal-body">' + o.body + "</div>" +
      '<div class="modal-foot">' +
      '<button class="btn btn-ghost" data-close>' + escapeHtml(o.cancelText) + "</button>" +
      '<button class="btn ' + (o.danger ? "btn-danger" : "btn-primary") + '" data-confirm>' +
      escapeHtml(o.confirmText) + "</button></div></div>";

    document.body.appendChild(back);
    requestAnimationFrame(() => back.classList.add("open"));

    return new Promise((resolve) => {
      const done = (val) => {
        back.classList.remove("open");
        setTimeout(() => back.remove(), 320);
        document.removeEventListener("keydown", onKey);
        resolve(val);
      };
      const onKey = (e) => { if (e.key === "Escape") done(false); };
      $$("[data-close]", back).forEach((b) => b.addEventListener("click", () => done(false)));
      $("[data-confirm]", back).addEventListener("click", () => done(true));
      back.addEventListener("click", (e) => { if (e.target === back) done(false); });
      document.addEventListener("keydown", onKey);
      $("[data-confirm]", back).focus();
    });
  }

  /* ---------- Loading helpers ---------- */
  function skeletonCards(count) {
    let out = "";
    for (let i = 0; i < (count || 8); i++) {
      out +=
        '<div class="sk-card"><div class="skeleton sk-media"></div>' +
        '<div class="sk-lines">' +
        '<div class="skeleton sk-line" style="width:40%"></div>' +
        '<div class="skeleton sk-line" style="width:88%"></div>' +
        '<div class="skeleton sk-line" style="width:55%"></div>' +
        "</div></div>";
    }
    return out;
  }

  function withLoading(btn, promiseOrFn) {
    btn.classList.add("loading");
    btn.disabled = true;
    const finish = () => { btn.classList.remove("loading"); btn.disabled = false; };
    const result = typeof promiseOrFn === "function" ? promiseOrFn() : promiseOrFn;
    return Promise.resolve(result).then((v) => { finish(); return v; }, (e) => { finish(); throw e; });
  }

  const delay = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- Reveal on scroll ---------- */
  function observeReveals(root) {
    const items = $$(".reveal:not(.in)", root || document);
    if (!items.length) return;
    if (!("IntersectionObserver" in window) ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach((i) => i.classList.add("in"));
      return;
    }
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("in"); obs.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });
    items.forEach((i) => obs.observe(i));
  }

  /* ---------- Validation ---------- */
  const validators = {
    required: (v) => (String(v || "").trim() ? "" : "This field is required."),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(String(v).trim()) ? "" : "Enter a valid email address."),
    phone: (v) => (/^[6-9]\d{9}$/.test(String(v).replace(/\D/g, "").slice(-10)) ? "" : "Enter a valid 10-digit mobile number."),
    pin: (v) => (/^\d{6}$/.test(String(v).trim()) ? "" : "Enter a valid 6-digit PIN code."),
    password: (v) => (String(v).length >= 8 ? "" : "Password must be at least 8 characters."),
    card: (v) => (String(v).replace(/\s/g, "").length === 16 ? "" : "Enter a valid 16-digit card number."),
    cvv: (v) => (/^\d{3,4}$/.test(String(v).trim()) ? "" : "Enter a valid CVV."),
    upi: (v) => (/^[\w.\-]{2,}@[a-z]{2,}$/i.test(String(v).trim()) ? "" : "Enter a valid UPI ID (e.g. name@bank)."),
  };

  function validateField(input, rules) {
    let msg = "";
    for (let i = 0; i < rules.length && !msg; i++) {
      const rule = rules[i];
      msg = typeof rule === "function" ? rule(input.value) : validators[rule](input.value);
    }
    const errEl = input.parentElement.querySelector(".field-error") ||
                  (input.closest(".field") && input.closest(".field").querySelector(".field-error"));
    input.classList.toggle("invalid", !!msg);
    if (errEl) errEl.textContent = msg;
    return !msg;
  }

  function validateForm(form, schema) {
    let ok = true;
    Object.keys(schema).forEach((name) => {
      const input = form.querySelector('[name="' + name + '"]');
      if (!input) return;
      if (!validateField(input, schema[name])) ok = false;
    });
    return ok;
  }

  function passwordStrength(pw) {
    let score = 0;
    if (pw.length >= 8) score++;
    if (pw.length >= 12) score++;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
    if (/\d/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    const levels = [
      { label: "Too short", color: "#ef4444", pct: 12 },
      { label: "Weak", color: "#ef4444", pct: 28 },
      { label: "Fair", color: "#f97316", pct: 48 },
      { label: "Good", color: "#f59e0b", pct: 68 },
      { label: "Strong", color: "#10b981", pct: 86 },
      { label: "Excellent", color: "#10b981", pct: 100 },
    ];
    return levels[Math.min(score, 5)];
  }

  global.AURORA_UI = {
    $, $$, el, escapeHtml, debounce, throttle,
    params, param, money, num, dateLabel, timeAgo,
    icon, iconFilled, ICONS, stars,
    toast, modal, skeletonCards, withLoading, delay,
    observeReveals, validators, validateField, validateForm, passwordStrength,
  };
})(window);
