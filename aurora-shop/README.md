# Aurora — Premium E-Commerce Storefront

A production-quality multi-page storefront built with vanilla HTML, CSS and JavaScript.
No frameworks, no build step, no dependencies. Open `index.html` and it runs.

---

## Running it

Double-click `index.html`, or serve the folder for cleanest behaviour:

```bash
python -m http.server 8000     # then open http://localhost:8000
# or
npx serve .
```

---

## Folder structure

```
aurora-shop/
├── index.html                  Home — hero slider, categories, deals, rails
├── products.html               Listing — filters, sort, pagination, grid/list
├── product.html                Detail — gallery + zoom, specs, reviews, related
├── cart.html                   Cart — quantities, coupons, shipping, totals
├── wishlist.html               Saved items
├── checkout.html               Shipping form, payment methods, order summary
├── order-confirmation.html     Receipt + tracking timeline
├── login.html                  Sign in
├── register.html               Create account (with password strength meter)
├── forgot-password.html        Reset flow
├── account.html                Dashboard — orders, addresses, wishlist, settings
│
└── assets/
    ├── css/
    │   ├── main.css            Design tokens, theming, base, shared components
    │   └── pages.css           Page-specific layouts
    ├── data/
    │   └── products.js         Catalogue: 24 products, specs, reviews, artwork
    └── js/
        ├── ui.js               Icons, formatting, toasts, modals, validation
        ├── store.js            State + localStorage + pub/sub (the core)
        ├── components.js       Header, footer, product card, grids
        ├── app.js              Boot: theme, search, drawer, badges, reveals
        └── pages/              One module per page
            ├── home.js
            ├── products.js
            ├── product.js
            ├── cart.js
            ├── wishlist.js
            ├── checkout.js
            ├── confirmation.js
            ├── auth.js
            └── account.js
```

Every page loads the same five core scripts in the same order, then one page module:

```html
<script src="assets/data/products.js"></script>
<script src="assets/js/ui.js"></script>
<script src="assets/js/store.js"></script>
<script src="assets/js/components.js"></script>
<script src="assets/js/app.js"></script>
<script src="assets/js/pages/<page>.js"></script>
```

Header, mobile drawer and footer are rendered from `components.js`, so they are
written once and appear identically on all eleven pages.

---

## Features

**Storefront**
- Hero slider with autoplay, dots, arrows, touch swipe and pause-on-hover
- Category tiles, deal-of-the-day countdown, trending / deals / new-arrival rails
- Filtering by category, brand, max price, rating, stock, discount and newness
- Seven sort orders, grid/list view toggle, pagination with ellipsis
- All listing state is reflected in the URL, so filtered views are shareable
- Product gallery with hover zoom, thumbnails, full-screen lightbox (arrow keys work)
- Tabbed detail page: overview, specifications, reviews, shipping
- Review submission with star picker and "helpful" voting
- Related products and recently viewed, tracked across sessions

**Commerce**
- Cart with per-variant lines, quantity stepper, stock ceilings, save-for-later
- Coupons: `AURORA10`, `WELCOME500`, `FESTIVE20`, `FREESHIP`
- Free-shipping progress bar, standard vs express, 18% GST, running savings total
- Checkout with validated shipping form and four payment methods
  (card with input masking, UPI, net banking, COD)
- Order placement, confirmation page with tracking timeline, printable invoice
- Wishlist with bulk "add all in-stock to cart"

**Account**
- Login, register (password strength meter), forgot-password flow
- Dashboard with lifetime stats, order history, buy-again, invoices
- Saved addresses with default selection, notification preferences

**Interface**
- Dark/light mode that follows the system by default and persists your choice,
  applied before first paint so there is no flash
- Sticky header with debounced search, autocomplete (products + terms),
  keyboard navigation and `/` to focus
- Toast notifications, skeleton loaders, button spinners, scroll reveals
- Responsive from 360px to ultrawide; `prefers-reduced-motion` respected
- Semantic HTML, ARIA labels, visible focus rings, skip link, print styles
- Per-page meta descriptions, canonical URLs, Open Graph tags and
  JSON-LD structured data (`OnlineStore` on home, `Product` on detail pages)

---

## Data

`assets/data/products.js` holds 24 products with brands, categories, prices,
MRPs, stock levels, colours, variants, highlights, specifications and reviews.

### Images

Each product carries one curated Unsplash photo ID in the `PHOTOS` map. The
four-shot gallery is built by requesting different crop anchors of that same
photo (`entropy`, `top`, `bottom`, `right`), which reads like a real multi-angle
gallery while guaranteeing every shot is of the correct product.

```js
const PHOTOS = {
  1: "1505740420928-5e560c06d30e",   // over-ear headphones
  2: "1590658268037-6bf12165a8df",   // wireless earbuds
  ...
};
```

Every product also keeps a locally generated SVG artwork in `fallbacks`. A
capture-phase error listener in `app.js` swaps it in automatically if a photo
fails to load, so the storefront still looks intentional offline or behind a
restrictive network.

To use your own photography, drop files into `assets/img/` and replace the
`images` array for that product:

```js
images: [
  "assets/img/halo-pro-1.jpg",
  "assets/img/halo-pro-2.jpg",
  "assets/img/halo-pro-3.jpg",
  "assets/img/halo-pro-4.jpg",
],
```

Photos are used under the [Unsplash licence](https://unsplash.com/license) —
free for commercial and non-commercial use, no attribution required. Brand names
in the catalogue are fictional, so no third-party trademarks are used.

Store-wide settings live at the bottom of the same file:

```js
config: {
  currency: "INR",
  freeShippingThreshold: 4999,
  shippingFee: 149,
  expressFee: 349,
  taxRate: 0.18,
  pageSize: 8,
}
```

---

## State

Everything persists to `localStorage` under the key `aurora:v1` — cart, wishlist,
orders, addresses, profile, theme and preferences. State changes broadcast through
a small pub/sub layer, so cart badges and any subscribed view update instantly,
including across browser tabs.

`store.js` is the single source of truth. Pages never write to `localStorage`
directly; they call methods like `S.addToCart()`, `S.applyCoupon()`, `S.placeOrder()`.

---

## Theming

Change the entire palette from the `:root` block in `main.css`:

```css
--brand-600: #4f46e5;    /* primary actions */
--accent-500: #06b6d4;   /* highlights */
--radius: 16px;          /* corner rounding */
```

The dark palette is a single `[data-theme="dark"]` override of the same variables.

---

## Notes

This is a front-end demo. Authentication, payments and orders are simulated in the
browser — no server, no real transactions, and nothing is transmitted anywhere.
Swapping in a real backend means replacing the catalogue import and the auth/order
methods in `store.js` with `fetch` calls; the UI layer needs no changes.

Built by Abhishek Katoch.
