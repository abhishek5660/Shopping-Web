/* ============================================================
   AURORA — Application boot
   Chrome mount · theme · search autocomplete · drawer · reveals
   ============================================================ */
(function (global) {
  "use strict";

  const UI = global.AURORA_UI;
  const S = global.AURORA_STORE;
  const C = global.AURORA_COMPONENTS;
  const { $, icon } = UI;

  const App = {};

  /* ---------- Image fallback ----------
     Product photos load from a CDN. If one fails (offline, blocked, 404) swap in
     the locally generated SVG artwork carried on data-fallback. The error event
     does not bubble, so this listens in the capture phase. */
  function initImageFallback() {
    document.addEventListener(
      "error",
      (e) => {
        const img = e.target;
        if (!img || img.tagName !== "IMG") return;
        const fb = img.getAttribute("data-fallback");
        if (fb && img.src !== fb) {
          img.src = fb;
          img.removeAttribute("data-fallback");
          img.classList.add("is-fallback");
        }
      },
      true
    );
  }

  /* ---------- Page loader ---------- */
  function hideLoader() {
    const loader = $("#pageLoader");
    if (!loader) return;
    setTimeout(() => {
      loader.classList.add("done");
      setTimeout(() => loader.remove(), 600);
    }, 220);
  }

  /* ---------- Theme ---------- */
  function initTheme() {
    S.applyTheme();
    const btn = $("#themeToggle");
    if (!btn) return;

    const paint = () => {
      const dark = S.activeTheme() === "dark";
      btn.innerHTML = icon(dark ? "sun" : "moon");
      btn.setAttribute("title", dark ? "Switch to light mode" : "Switch to dark mode");
      btn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    };
    paint();

    btn.addEventListener("click", () => {
      const next = S.toggleTheme();
      paint();
      UI.toast(next === "dark" ? "Dark mode on" : "Light mode on", { type: "info", duration: 1600 });
    });

    if (window.matchMedia) {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      const onChange = () => { if (!S.get().theme) { S.applyTheme(); paint(); } };
      if (mq.addEventListener) mq.addEventListener("change", onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }
  }

  /* ---------- Sticky header shadow ---------- */
  function initHeaderScroll() {
    const header = $(".site-header");
    if (!header) return;
    const onScroll = UI.throttle(() => {
      header.classList.toggle("scrolled", window.scrollY > 10);
    }, 100);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Mobile drawer ---------- */
  function initDrawer() {
    const drawer = $("#mobileDrawer");
    const backdrop = $("#drawerBackdrop");
    const toggle = $("#navToggle");
    if (!drawer || !backdrop) return;

    const open = () => {
      drawer.classList.add("open");
      backdrop.classList.add("open");
      document.body.classList.add("no-scroll");
      if (toggle) toggle.setAttribute("aria-expanded", "true");
    };
    const close = () => {
      drawer.classList.remove("open");
      backdrop.classList.remove("open");
      document.body.classList.remove("no-scroll");
      if (toggle) toggle.setAttribute("aria-expanded", "false");
    };

    if (toggle) toggle.addEventListener("click", open);
    backdrop.addEventListener("click", close);
    const closeBtn = $("#drawerClose");
    if (closeBtn) closeBtn.addEventListener("click", close);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });

    const logout = $("#drawerLogout");
    if (logout) {
      logout.addEventListener("click", () => {
        S.logout();
        UI.toast("You've been signed out.", { type: "info" });
        setTimeout(() => { location.href = "index.html"; }, 700);
      });
    }
  }

  /* ---------- Search + autocomplete ---------- */
  function initSearch() {
    const form = $("#searchForm");
    const input = $("#searchInput");
    const box = $("#suggestBox");
    const clear = $("#searchClear");
    if (!form || !input || !box) return;

    let activeIndex = -1;
    let items = [];

    const preset = UI.param("q");
    if (preset) { input.value = preset; if (clear) clear.classList.add("show"); }

    const closeBox = () => {
      box.classList.remove("open");
      activeIndex = -1;
    };

    const highlight = (text, q) => {
      const idx = text.toLowerCase().indexOf(q.toLowerCase());
      if (idx < 0) return UI.escapeHtml(text);
      return (
        UI.escapeHtml(text.slice(0, idx)) +
        "<mark>" + UI.escapeHtml(text.slice(idx, idx + q.length)) + "</mark>" +
        UI.escapeHtml(text.slice(idx + q.length))
      );
    };

    const render = (q) => {
      const products = S.search(q, 6);
      const terms = S.suggestions(q, 4);
      items = [];

      if (!products.length && !terms.length) {
        box.innerHTML = '<div class="suggest-empty">No matches for “' + UI.escapeHtml(q) + "”.<br>" +
          "<span class=\"tiny\">Try a broader term like “audio” or “laptop”.</span></div>";
        box.classList.add("open");
        return;
      }

      let html = "";
      if (terms.length) {
        html += '<div class="suggest-head">Suggestions</div>';
        terms.forEach((t) => {
          items.push({ type: "term", value: t });
          html += '<button type="button" class="suggest-item suggest-term" data-term="' + UI.escapeHtml(t) + '">' +
            icon("search") + "<span>" + highlight(t, q) + "</span></button>";
        });
      }
      if (products.length) {
        html += '<div class="suggest-head">Products</div>';
        products.forEach((p) => {
          items.push({ type: "product", value: p.id });
          html +=
            '<a class="suggest-item" href="product.html?id=' + p.id + '">' +
            '<img src="' + p.thumb + '" data-fallback="' + p.fallback + '" alt="" loading="lazy">' +
            '<span class="si-body"><span class="si-title">' + highlight(p.title, q) + "</span>" +
            '<span class="si-cat">' + UI.escapeHtml(p.brand) + " · " + UI.escapeHtml(p.category) + "</span></span>" +
            '<span class="si-price">' + UI.money(p.price) + "</span></a>";
        });
      }
      box.innerHTML = html;
      box.classList.add("open");
    };

    const onInput = UI.debounce(() => {
      const q = input.value.trim();
      if (clear) clear.classList.toggle("show", !!q);
      if (q.length < 2) { closeBox(); return; }
      render(q);
    }, 220);

    input.addEventListener("input", onInput);
    input.addEventListener("focus", () => {
      if (input.value.trim().length >= 2) render(input.value.trim());
    });

    input.addEventListener("keydown", (e) => {
      const nodes = Array.from(box.querySelectorAll(".suggest-item"));
      if (!box.classList.contains("open") || !nodes.length) return;

      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        activeIndex += e.key === "ArrowDown" ? 1 : -1;
        if (activeIndex < 0) activeIndex = nodes.length - 1;
        if (activeIndex >= nodes.length) activeIndex = 0;
        nodes.forEach((n, i) => n.classList.toggle("active", i === activeIndex));
        nodes[activeIndex].scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter" && activeIndex > -1) {
        e.preventDefault();
        nodes[activeIndex].click();
      } else if (e.key === "Escape") {
        closeBox();
        input.blur();
      }
    });

    box.addEventListener("click", (e) => {
      const term = e.target.closest("[data-term]");
      if (term) {
        input.value = term.getAttribute("data-term");
        form.requestSubmit ? form.requestSubmit() : form.submit();
      }
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest("#searchWrap")) closeBox();
    });

    if (clear) {
      clear.addEventListener("click", () => {
        input.value = "";
        clear.classList.remove("show");
        closeBox();
        input.focus();
      });
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = input.value.trim();
      closeBox();
      location.href = q ? "products.html?q=" + encodeURIComponent(q) : "products.html";
    });

    /* Keyboard shortcut: "/" focuses search */
    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) {
        e.preventDefault();
        input.focus();
      }
    });
  }

  /* ---------- Newsletter ---------- */
  function initNewsletter() {
    const form = $("#newsletterForm");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = form.querySelector('input[name="email"]');
      const err = UI.validators.email(input.value);
      if (err) {
        input.focus();
        UI.toast(err, { type: "error", title: "Check your email" });
        return;
      }
      const btn = form.querySelector("button");
      UI.withLoading(btn, UI.delay(700)).then(() => {
        S.updateSettings({ newsletter: true });
        form.reset();
        UI.toast("You're on the list. Your 10% code is on its way.", {
          type: "success", title: "Subscribed",
        });
      });
    });
  }

  /* ---------- Back-to-top on long pages ---------- */
  function initScrollTop() {
    const btn = $("#toTop");
    if (!btn) return;
    const onScroll = UI.throttle(() => {
      btn.classList.toggle("hide", window.scrollY <= 700);
    }, 150);
    window.addEventListener("scroll", onScroll, { passive: true });
    btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  /* ---------- Auth guard ---------- */
  function requireAuth(redirectTo) {
    if (S.isLoggedIn()) return true;
    const next = encodeURIComponent(location.pathname.split("/").pop() + location.search);
    location.href = (redirectTo || "login.html") + "?next=" + next;
    return false;
  }

  /* ---------- Boot ---------- */
  function boot(opts) {
    const o = opts || {};
    initImageFallback();
    C.mountChrome(o.active || "");
    initTheme();
    initHeaderScroll();
    initDrawer();
    initSearch();
    initNewsletter();
    initScrollTop();
    C.bindCatalogActions(document);
    C.syncBadges();
    S.subscribe(C.syncBadges);
    UI.observeReveals();
    hideLoader();
  }

  App.boot = boot;
  App.requireAuth = requireAuth;
  global.AURORA_APP = App;
})(window);
