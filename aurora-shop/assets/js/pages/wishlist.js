/* ============================================================
   AURORA — Wishlist page
   ============================================================ */
(function (global) {
  "use strict";

  const UI = global.AURORA_UI;
  const S = global.AURORA_STORE;
  const C = global.AURORA_COMPONENTS;
  const { $ } = UI;

  function render() {
    const items = S.wishlistProducts();
    const mount = $("#wishMount");
    const addAll = $("#addAllBtn");
    const clear = $("#clearWishBtn");

    if (!items.length) {
      addAll.classList.add("hide");
      clear.classList.add("hide");
      $("#wishSub").textContent = "Nothing saved yet.";
      mount.innerHTML = C.emptyState({
        icon: "heart",
        title: "Your wishlist is empty",
        message: "Tap the heart on any product to keep it here while you decide.",
        ctaHref: "products.html",
        ctaText: "Browse products",
      });
      return;
    }

    const inStock = items.filter((p) => p.inStock);
    addAll.classList.toggle("hide", !inStock.length);
    clear.classList.remove("hide");
    $("#wishSub").textContent =
      items.length + " item" + (items.length === 1 ? "" : "s") + " saved · " + inStock.length + " in stock";

    mount.innerHTML = '<div class="grid-products" id="wishGrid"></div>';
    C.renderGrid($("#wishGrid"), items, { showCta: true });
  }

  document.addEventListener("DOMContentLoaded", () => {
    global.AURORA_APP.boot({ active: "" });
    render();

    /* re-render when a heart is toggled anywhere on the page */
    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-fav]")) setTimeout(render, 60);
    });

    $("#addAllBtn").addEventListener("click", (e) => {
      const btn = e.currentTarget;
      UI.withLoading(btn, UI.delay(420)).then(() => {
        const items = S.wishlistProducts().filter((p) => p.inStock);
        let added = 0;
        items.forEach((p) => { if (S.addToCart(p.id, { qty: 1 }).ok) added++; });
        UI.toast(added + " item" + (added === 1 ? "" : "s") + " added to your cart.", {
          type: added ? "success" : "error",
          title: added ? "Added to cart" : "Nothing added",
        });
        if (added) C.bumpBadge("cartCount");
      });
    });

    $("#clearWishBtn").addEventListener("click", () => {
      UI.modal({
        title: "Clear your wishlist?",
        body: "<p class='muted'>Every saved item will be removed. This can't be undone.</p>",
        confirmText: "Clear wishlist",
        danger: true,
      }).then((yes) => {
        if (!yes) return;
        S.wishlistProducts().forEach((p) => S.toggleWishlist(p.id));
        UI.toast("Wishlist cleared.", { type: "info" });
        render();
      });
    });
  });
})(window);
