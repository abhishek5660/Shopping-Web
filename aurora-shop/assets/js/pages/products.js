/* ============================================================
   AURORA — Product listing
   Filtering · sorting · pagination · URL state
   ============================================================ */
(function (global) {
  "use strict";

  const UI = global.AURORA_UI;
  const S = global.AURORA_STORE;
  const C = global.AURORA_COMPONENTS;
  const DATA = global.AURORA_DATA;
  const { $, $$, icon, escapeHtml, money } = UI;

  const PAGE_SIZE = DATA.config.pageSize;
  const MAX_PRICE = Math.max.apply(null, DATA.products.map((p) => p.price));

  const state = {
    q: "",
    categories: [],
    brands: [],
    maxPrice: MAX_PRICE,
    minRating: 0,
    inStock: false,
    bigDiscount: false,
    onlyNew: false,
    sort: "popular",
    page: 1,
    view: "grid",
  };

  /* ---------- URL <-> state ---------- */
  function readUrl() {
    const p = UI.params();
    state.q = p.get("q") || "";
    state.categories = (p.get("category") || "").split(",").filter(Boolean);
    state.brands = (p.get("brand") || "").split(",").filter(Boolean);
    state.maxPrice = parseInt(p.get("maxPrice"), 10) || MAX_PRICE;
    state.minRating = parseFloat(p.get("rating")) || 0;
    state.inStock = p.get("inStock") === "1";
    state.bigDiscount = p.get("deal") === "1";
    state.onlyNew = p.get("new") === "1";
    state.sort = p.get("sort") || "popular";
    state.page = Math.max(1, parseInt(p.get("page"), 10) || 1);
  }

  function writeUrl(replace) {
    const p = new URLSearchParams();
    if (state.q) p.set("q", state.q);
    if (state.categories.length) p.set("category", state.categories.join(","));
    if (state.brands.length) p.set("brand", state.brands.join(","));
    if (state.maxPrice < MAX_PRICE) p.set("maxPrice", state.maxPrice);
    if (state.minRating) p.set("rating", state.minRating);
    if (state.inStock) p.set("inStock", "1");
    if (state.bigDiscount) p.set("deal", "1");
    if (state.onlyNew) p.set("new", "1");
    if (state.sort !== "popular") p.set("sort", state.sort);
    if (state.page > 1) p.set("page", state.page);
    const url = location.pathname + (p.toString() ? "?" + p.toString() : "");
    history[replace ? "replaceState" : "pushState"]({}, "", url);
  }

  /* ---------- Filtering ---------- */
  function apply() {
    let list = DATA.products.slice();

    if (state.q) list = S.search(state.q, 999);
    if (state.categories.length) list = list.filter((p) => state.categories.indexOf(p.category) > -1);
    if (state.brands.length) list = list.filter((p) => state.brands.indexOf(p.brand) > -1);
    list = list.filter((p) => p.price <= state.maxPrice);
    if (state.minRating) list = list.filter((p) => p.rating >= state.minRating);
    if (state.inStock) list = list.filter((p) => p.inStock);
    if (state.bigDiscount) list = list.filter((p) => p.discount >= 25);
    if (state.onlyNew) list = list.filter((p) => p.tags.indexOf("new") > -1);

    const sorters = {
      popular: (a, b) => b.sold * b.rating - a.sold * a.rating,
      newest: (a, b) => b.createdAt - a.createdAt,
      "price-asc": (a, b) => a.price - b.price,
      "price-desc": (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating || b.ratingCount - a.ratingCount,
      discount: (a, b) => b.discount - a.discount,
      name: (a, b) => a.title.localeCompare(b.title),
    };
    if (state.q && state.sort === "popular") return list; // keep relevance order
    return list.sort(sorters[state.sort] || sorters.popular);
  }

  /* ---------- Render ---------- */
  function renderFilters() {
    const catWrap = $("#filterCategories");
    catWrap.innerHTML = DATA.categories
      .map((c) => {
        const n = DATA.products.filter((p) => p.category === c.id).length;
        const on = state.categories.indexOf(c.id) > -1;
        return (
          '<label class="checkbox"><input type="checkbox" data-cat="' + c.id + '"' + (on ? " checked" : "") +
          "><span>" + escapeHtml(c.name) + '</span><span class="count">' + n + "</span></label>"
        );
      })
      .join("");

    const brandWrap = $("#filterBrands");
    brandWrap.innerHTML = DATA.brands
      .map((b) => {
        const n = DATA.products.filter((p) => p.brand === b).length;
        const on = state.brands.indexOf(b) > -1;
        return (
          '<label class="checkbox"><input type="checkbox" data-brand="' + escapeHtml(b) + '"' + (on ? " checked" : "") +
          "><span>" + escapeHtml(b) + '</span><span class="count">' + n + "</span></label>"
        );
      })
      .join("");

    const ratingWrap = $("#filterRating");
    ratingWrap.innerHTML = [4.5, 4, 3.5, 0]
      .map((r) => {
        const label = r === 0 ? "All ratings" : r + " & above";
        return (
          '<label class="radio"><input type="radio" name="rating" data-rating="' + r + '"' +
          (state.minRating === r ? " checked" : "") + "><span>" +
          (r ? UI.stars(r) + " " : "") + label + "</span></label>"
        );
      })
      .join("");

    $("#priceRange").value = state.maxPrice;
    $("#priceRange").max = MAX_PRICE;
    $("#priceLabel").textContent = money(state.maxPrice);
    $("#fltInStock").checked = state.inStock;
    $("#fltDiscount").checked = state.bigDiscount;
    $("#fltNew").checked = state.onlyNew;
    $("#sortSelect").value = state.sort;
  }

  function renderActiveChips() {
    const wrap = $("#activeFilters");
    const chips = [];

    if (state.q) chips.push({ label: '“' + state.q + '”', clear: () => { state.q = ""; } });

    state.categories.forEach((c) => {
      const cat = DATA.categories.find((x) => x.id === c);
      chips.push({
        label: cat ? cat.name : c,
        clear: () => { state.categories = state.categories.filter((x) => x !== c); },
      });
    });

    state.brands.forEach((b) =>
      chips.push({ label: b, clear: () => { state.brands = state.brands.filter((x) => x !== b); } })
    );

    if (state.maxPrice < MAX_PRICE)
      chips.push({ label: "Under " + money(state.maxPrice), clear: () => { state.maxPrice = MAX_PRICE; } });

    if (state.minRating)
      chips.push({ label: state.minRating + "★ & above", clear: () => { state.minRating = 0; } });

    if (state.inStock) chips.push({ label: "In stock", clear: () => { state.inStock = false; } });
    if (state.bigDiscount) chips.push({ label: "25%+ off", clear: () => { state.bigDiscount = false; } });
    if (state.onlyNew) chips.push({ label: "New arrivals", clear: () => { state.onlyNew = false; } });

    if (!chips.length) { wrap.innerHTML = ""; return; }

    wrap.innerHTML =
      chips
        .map((c, i) => '<button class="chip active" data-chip="' + i + '">' + escapeHtml(c.label) + '<span class="x">×</span></button>')
        .join("") +
      '<button class="chip" id="chipClearAll">Clear all</button>';

    $$("[data-chip]", wrap).forEach((btn) => {
      btn.addEventListener("click", () => {
        chips[parseInt(btn.getAttribute("data-chip"), 10)].clear();
        state.page = 1;
        update();
      });
    });
    const clearAll = $("#chipClearAll");
    if (clearAll) clearAll.addEventListener("click", resetFilters);
  }

  function renderPagination(total) {
    const wrap = $("#pagination");
    const pages = Math.ceil(total / PAGE_SIZE);
    if (pages <= 1) { wrap.innerHTML = ""; return; }

    const cur = state.page;
    const nums = [];
    const push = (n) => { if (nums.indexOf(n) < 0 && n >= 1 && n <= pages) nums.push(n); };
    push(1); push(2);
    for (let i = cur - 1; i <= cur + 1; i++) push(i);
    push(pages - 1); push(pages);
    nums.sort((a, b) => a - b);

    let html =
      '<button data-page="' + (cur - 1) + '"' + (cur === 1 ? " disabled" : "") + ' aria-label="Previous page">' +
      icon("chevronLeft") + "</button>";

    let last = 0;
    nums.forEach((n) => {
      if (n - last > 1) html += '<button class="dots" disabled>…</button>';
      html += '<button data-page="' + n + '"' + (n === cur ? ' class="active" aria-current="page"' : "") + ">" + n + "</button>";
      last = n;
    });

    html +=
      '<button data-page="' + (cur + 1) + '"' + (cur === pages ? " disabled" : "") + ' aria-label="Next page">' +
      icon("chevronRight") + "</button>";

    wrap.innerHTML = html;
    $$("[data-page]", wrap).forEach((btn) => {
      btn.addEventListener("click", () => {
        const n = parseInt(btn.getAttribute("data-page"), 10);
        if (isNaN(n) || n < 1 || n > pages || n === cur) return;
        state.page = n;
        update();
        window.scrollTo({ top: $(".listing-toolbar").offsetTop - 150, behavior: "smooth" });
      });
    });
  }

  function renderHeading() {
    let title = "All products";
    let sub = "Considered products across audio, computing, mobile and lifestyle.";

    if (state.q) {
      title = "Results for “" + state.q + "”";
      sub = "Showing everything matching your search.";
    } else if (state.categories.length === 1) {
      const cat = DATA.categories.find((c) => c.id === state.categories[0]);
      if (cat) { title = cat.name; sub = cat.blurb + " — chosen and tested by our team."; }
    } else if (state.sort === "discount") {
      title = "Today's deals";
      sub = "The steepest markdowns in the catalogue right now.";
    } else if (state.sort === "newest") {
      title = "New arrivals";
      sub = "The most recent additions to the Aurora range.";
    }

    $("#listingTitle").textContent = title;
    $("#listingSub").textContent = sub;
    $("#crumbCurrent").textContent = title;
    document.title = title + " — Aurora";
  }

  function update(skipUrl) {
    const results = apply();
    const pages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
    if (state.page > pages) state.page = pages;

    const start = (state.page - 1) * PAGE_SIZE;
    const slice = results.slice(start, start + PAGE_SIZE);

    const grid = $("#productGrid");
    const emptyMount = $("#emptyMount");

    renderHeading();
    renderActiveChips();

    $("#resultCount").innerHTML = results.length
      ? "Showing <strong>" + (start + 1) + "–" + Math.min(start + PAGE_SIZE, results.length) +
        "</strong> of <strong>" + results.length + "</strong> products"
      : "No products found";

    grid.className = "grid-products" + (state.view === "list" ? " list-view" : "");

    if (!results.length) {
      grid.innerHTML = "";
      emptyMount.innerHTML = C.emptyState({
        icon: "search",
        title: "Nothing matched those filters",
        message: "Try widening your price range or clearing a filter or two — there's likely something close.",
      });
      const btn = UI.el("button", { class: "btn btn-primary", text: "Clear all filters" });
      btn.addEventListener("click", resetFilters);
      emptyMount.querySelector(".empty-state").appendChild(btn);
    } else {
      emptyMount.innerHTML = "";
      C.renderGrid(grid, slice, { showCta: state.view === "list" });
    }

    renderPagination(results.length);
    if (!skipUrl) writeUrl(true);
  }

  function resetFilters() {
    state.q = "";
    state.categories = [];
    state.brands = [];
    state.maxPrice = MAX_PRICE;
    state.minRating = 0;
    state.inStock = false;
    state.bigDiscount = false;
    state.onlyNew = false;
    state.page = 1;
    renderFilters();
    update();
  }

  /* ---------- Events ---------- */
  function bind() {
    /* collapse groups */
    $$(".fgroup-head").forEach((head) => {
      head.addEventListener("click", () => {
        const group = head.closest(".fgroup");
        const collapsed = group.classList.toggle("collapsed");
        head.setAttribute("aria-expanded", String(!collapsed));
      });
    });

    $("#filterCategories").addEventListener("change", (e) => {
      const cb = e.target.closest("[data-cat]");
      if (!cb) return;
      const id = cb.getAttribute("data-cat");
      if (cb.checked) state.categories.push(id);
      else state.categories = state.categories.filter((c) => c !== id);
      state.page = 1;
      update();
    });

    $("#filterBrands").addEventListener("change", (e) => {
      const cb = e.target.closest("[data-brand]");
      if (!cb) return;
      const b = cb.getAttribute("data-brand");
      if (cb.checked) state.brands.push(b);
      else state.brands = state.brands.filter((x) => x !== b);
      state.page = 1;
      update();
    });

    $("#filterRating").addEventListener("change", (e) => {
      const r = e.target.closest("[data-rating]");
      if (!r) return;
      state.minRating = parseFloat(r.getAttribute("data-rating"));
      state.page = 1;
      update();
    });

    const range = $("#priceRange");
    range.addEventListener("input", () => {
      state.maxPrice = parseInt(range.value, 10);
      $("#priceLabel").textContent = money(state.maxPrice);
    });
    range.addEventListener("change", () => { state.page = 1; update(); });

    ["fltInStock", "fltDiscount", "fltNew"].forEach((id) => {
      $("#" + id).addEventListener("change", (e) => {
        if (id === "fltInStock") state.inStock = e.target.checked;
        if (id === "fltDiscount") state.bigDiscount = e.target.checked;
        if (id === "fltNew") state.onlyNew = e.target.checked;
        state.page = 1;
        update();
      });
    });

    $("#sortSelect").addEventListener("change", (e) => {
      state.sort = e.target.value;
      state.page = 1;
      update();
    });

    $("#clearFilters").addEventListener("click", resetFilters);

    $("#viewGrid").addEventListener("click", () => setView("grid"));
    $("#viewList").addEventListener("click", () => setView("list"));

    /* mobile filter drawer */
    const panel = $("#filtersPanel");
    const fab = $("#filterFab");
    const applyBtn = $("#applyMobile");

    const openFilters = () => {
      panel.classList.add("open");
      document.body.classList.add("no-scroll");
      applyBtn.classList.remove("hide");
    };
    const closeFilters = () => {
      panel.classList.remove("open");
      document.body.classList.remove("no-scroll");
    };
    fab.addEventListener("click", openFilters);
    applyBtn.addEventListener("click", closeFilters);
    document.addEventListener("click", (e) => {
      if (panel.classList.contains("open") && !e.target.closest("#filtersPanel") && !e.target.closest("#filterFab")) {
        closeFilters();
      }
    });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeFilters(); });

    window.addEventListener("popstate", () => { readUrl(); renderFilters(); update(true); });
  }

  function setView(view) {
    state.view = view;
    $("#viewGrid").classList.toggle("active", view === "grid");
    $("#viewList").classList.toggle("active", view === "list");
    try { localStorage.setItem("aurora:view", view); } catch (e) { /* noop */ }
    update();
  }

  /* ---------- Init ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    global.AURORA_APP.boot({ active: "all" });
    readUrl();
    try {
      const saved = localStorage.getItem("aurora:view");
      if (saved) state.view = saved;
    } catch (e) { /* noop */ }
    $("#viewGrid").classList.toggle("active", state.view === "grid");
    $("#viewList").classList.toggle("active", state.view === "list");
    renderFilters();
    bind();

    $("#productGrid").innerHTML = UI.skeletonCards(PAGE_SIZE);
    UI.delay(250).then(update);
  });
})(window);
