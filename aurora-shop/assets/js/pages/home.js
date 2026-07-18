/* ============================================================
   AURORA — Home page
   ============================================================ */
(function (global) {
  "use strict";

  const UI = global.AURORA_UI;
  const S = global.AURORA_STORE;
  const C = global.AURORA_COMPONENTS;
  const DATA = global.AURORA_DATA;
  const { $, icon, escapeHtml } = UI;

  /* ---------- Hero slider ---------- */
  function initHero() {
    const slider = $("#heroSlider");
    if (!slider) return;
    const slides = Array.from(slider.querySelectorAll(".hero-slide"));
    const dotsWrap = $("#heroDots");
    let index = 0;
    let timer = null;

    dotsWrap.innerHTML = slides
      .map((_, i) => '<button aria-label="Go to slide ' + (i + 1) + '"' + (i === 0 ? ' class="active"' : "") + "></button>")
      .join("");
    const dots = Array.from(dotsWrap.children);

    function go(next) {
      index = (next + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle("active", i === index));
      dots.forEach((d, i) => d.classList.toggle("active", i === index));
    }

    function start() {
      stop();
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      timer = setInterval(() => go(index + 1), 6000);
    }
    function stop() { if (timer) clearInterval(timer); }

    dots.forEach((d, i) => d.addEventListener("click", () => { go(i); start(); }));
    const prev = $("#heroPrev"), next = $("#heroNext");
    if (prev) prev.addEventListener("click", () => { go(index - 1); start(); });
    if (next) next.addEventListener("click", () => { go(index + 1); start(); });

    slider.addEventListener("mouseenter", stop);
    slider.addEventListener("mouseleave", start);

    /* touch swipe */
    let startX = null;
    slider.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; }, { passive: true });
    slider.addEventListener("touchend", (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
      startX = null;
      start();
    });

    document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
    start();
  }

  /* ---------- Trust strip ---------- */
  function renderTrust() {
    const wrap = $("#trustStrip");
    if (!wrap) return;
    const items = [
      { i: "truck", t: "Free delivery", s: "On orders over ₹4,999" },
      { i: "refresh", t: "30-day returns", s: "No-questions-asked policy" },
      { i: "shield", t: "2-year warranty", s: "Covered on every product" },
      { i: "lock", t: "Secure checkout", s: "256-bit encrypted payments" },
    ];
    wrap.innerHTML = items
      .map(
        (it, n) =>
          '<div class="trust-item reveal" data-d="' + n + '">' +
          '<span class="trust-ico">' + icon(it.i) + "</span>" +
          "<div><strong>" + it.t + "</strong><span>" + it.s + "</span></div></div>"
      )
      .join("");
  }

  /* ---------- Category tiles ---------- */
  function renderCategories() {
    const wrap = $("#catGrid");
    if (!wrap) return;
    wrap.innerHTML = DATA.categories
      .map((c, n) => {
        const count = DATA.products.filter((p) => p.category === c.id).length;
        return (
          '<a class="cat-tile reveal" data-d="' + (n % 5) + '" href="products.html?category=' + c.id + '">' +
          '<span class="cat-art">' + icon(catIcon(c.id)) + "</span>" +
          "<strong>" + escapeHtml(c.name) + "</strong>" +
          "<span>" + count + " products</span></a>"
        );
      })
      .join("");
  }

  function catIcon(id) {
    return {
      audio: "package", wearables: "clock", computers: "box",
      mobiles: "phone", cameras: "eye", lifestyle: "gift",
    }[id] || "box";
  }

  /* ---------- Countdown ---------- */
  function initCountdown() {
    const wrap = $("#countdown");
    if (!wrap) return;
    const cells = {
      h: wrap.querySelector('[data-cd="h"]'),
      m: wrap.querySelector('[data-cd="m"]'),
      s: wrap.querySelector('[data-cd="s"]'),
    };
    function tick() {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      let diff = Math.max(0, Math.floor((end - now) / 1000));
      const h = Math.floor(diff / 3600);
      const m = Math.floor((diff % 3600) / 60);
      const s = diff % 60;
      cells.h.textContent = String(h).padStart(2, "0");
      cells.m.textContent = String(m).padStart(2, "0");
      cells.s.textContent = String(s).padStart(2, "0");
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- Product sections ---------- */
  function renderSections() {
    const products = DATA.products.slice();

    const trending = products
      .slice()
      .sort((a, b) => b.sold * b.rating - a.sold * a.rating)
      .slice(0, 8);

    const deals = products
      .slice()
      .filter((p) => p.inStock)
      .sort((a, b) => b.discount - a.discount)
      .slice(0, 8);

    const fresh = products
      .slice()
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, 4);

    const trendingGrid = $("#trendingGrid");
    const dealsRail = $("#dealsRail");
    const newGrid = $("#newGrid");

    /* brief skeleton so the loading state is visible and intentional */
    if (trendingGrid) trendingGrid.innerHTML = UI.skeletonCards(8);
    if (dealsRail) dealsRail.innerHTML = UI.skeletonCards(5);
    if (newGrid) newGrid.innerHTML = UI.skeletonCards(4);

    UI.delay(280).then(() => {
      C.renderGrid(trendingGrid, trending);
      C.renderRail(dealsRail, deals);
      C.renderGrid(newGrid, fresh);
    });
  }

  /* ---------- Recently viewed ---------- */
  function renderRecent() {
    const section = $("#recentSection");
    const rail = $("#recentRail");
    if (!section || !rail) return;
    const items = S.recentProducts();
    if (!items.length) return;
    section.classList.remove("hide");
    C.renderRail(rail, items.slice(0, 8));
  }

  /* ---------- Init ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    global.AURORA_APP.boot({ active: "home" });
    initHero();
    renderTrust();
    renderCategories();
    initCountdown();
    renderSections();
    renderRecent();
    UI.observeReveals();
  });
})(window);
