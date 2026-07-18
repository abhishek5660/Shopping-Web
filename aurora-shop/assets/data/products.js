/* ============================================================
   AURORA — Product catalogue (local data source)
   ------------------------------------------------------------
   Every product image is generated as an inline SVG data-URI so
   the storefront renders perfectly offline. To use real photos,
   replace `images: art(...)` with an array of image URLs.
   ============================================================ */
(function (global) {
  "use strict";

  /* ---------- Inline SVG artwork generator ---------- */
  const GLYPHS = {
    headphones: '<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="2" y="14" width="4.5" height="7" rx="2.2"/><rect x="17.5" y="14" width="4.5" height="7" rx="2.2"/>',
    earbuds: '<path d="M8 4a4 4 0 0 0-4 4v6a3 3 0 0 0 6 0V9"/><circle cx="7" cy="18" r="2.4"/><path d="M16 4a4 4 0 0 1 4 4v6a3 3 0 0 1-6 0V9"/><circle cx="17" cy="18" r="2.4"/>',
    speaker: '<rect x="5" y="2" width="14" height="20" rx="3"/><circle cx="12" cy="15" r="3.6"/><circle cx="12" cy="7" r="1.6"/>',
    watch: '<rect x="6.5" y="6.5" width="11" height="11" rx="3.2"/><path d="M9 6.5 8.5 2.5h7L15 6.5M9 17.5l-.5 4h7l-.5-4"/><path d="M12 9.6V12l1.8 1.2"/>',
    laptop: '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M1.5 19.5h21"/><path d="M10 19.5h4"/>',
    tablet: '<rect x="5" y="2.5" width="14" height="19" rx="2.6"/><path d="M10.5 18.6h3"/>',
    phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10.5 5.4h3"/><path d="M10 18.8h4"/>',
    camera: '<path d="M2.5 8.5a2 2 0 0 1 2-2h2.6l1.4-2.4h7l1.4 2.4h2.6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-15a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="4"/>',
    drone: '<circle cx="5" cy="5.5" r="2.6"/><circle cx="19" cy="5.5" r="2.6"/><circle cx="5" cy="18.5" r="2.6"/><circle cx="19" cy="18.5" r="2.6"/><rect x="8.5" y="9" width="7" height="6" rx="1.8"/><path d="M6.8 7.2 9.4 9.8M17.2 7.2l-2.6 2.6M6.8 16.8l2.6-2.6M17.2 16.8l-2.6-2.6"/>',
    keyboard: '<rect x="2" y="6" width="20" height="12" rx="2.4"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8"/>',
    mouse: '<rect x="6.5" y="2.5" width="11" height="19" rx="5.5"/><path d="M12 6.5v3.5"/>',
    monitor: '<rect x="2" y="3.5" width="20" height="13" rx="2.2"/><path d="M8.5 21h7M12 16.5V21"/>',
    console: '<path d="M7 8h10a5 5 0 0 1 5 5v1.5a4 4 0 0 1-7.2 2.4L14 15.5h-4l-.8 1.4A4 4 0 0 1 2 14.5V13a5 5 0 0 1 5-5z"/><path d="M6.4 12.2v2.4M5.2 13.4h2.4"/><circle cx="16.6" cy="12.4" r=".9"/><circle cx="18.6" cy="14.2" r=".9"/>',
    sneaker: '<path d="M2 16.5h13.5l3.5 1.6a3 3 0 0 0 3-.4v1.8a1.5 1.5 0 0 1-1.5 1.5H2z"/><path d="M2 16.5V11l3.4-1.5 1.6 2 3-1.4 1.4 2.2 3.6-1.2 1 3.4"/>',
    jacket: '<path d="M8 3 4 5.5 2.5 12l3 1.2V21h13v-7.8l3-1.2L20 5.5 16 3l-4 3z"/><path d="M12 6v15"/>',
    sunglasses: '<path d="M2 8h20"/><path d="M3 8v3.6A3.4 3.4 0 0 0 6.4 15h1A3.4 3.4 0 0 0 10.8 11.6V8"/><path d="M13.2 8v3.6A3.4 3.4 0 0 0 16.6 15h1A3.4 3.4 0 0 0 21 11.6V8"/><path d="M10.8 10.2h2.4"/>',
    backpack: '<rect x="4" y="7" width="16" height="14" rx="4"/><path d="M9 7V5.5A3 3 0 0 1 15 5.5V7"/><path d="M9 13h6v4H9z"/>',
    lamp: '<path d="M7 3h10l3 7H4z"/><path d="M12 10v9"/><path d="M8 21h8"/>',
    chair: '<path d="M6 3h12v8H6z"/><path d="M5 11h14l-1 4H6z"/><path d="M7 15v6M17 15v6"/>',
    kettle: '<path d="M6 8h10a4 4 0 0 1 4 4v5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-5a4 4 0 0 1 2-3.4z"/><path d="M9 8V5.5h6V8"/><path d="M20 12h1.6a1.4 1.4 0 0 1 0 2.8H20"/>',
    perfume: '<rect x="7" y="9" width="10" height="12" rx="2.6"/><path d="M10 9V6h4v3"/><path d="M11 6V3.5h2.6"/>',
    book: '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>',
    fitness: '<path d="M3 9v6M7 6v12M17 6v12M21 9v6M7 12h10"/>',
    default: '<circle cx="12" cy="12" r="8"/>',
  };

  const PALETTES = {
    indigo: ["#4338ca", "#6366f1", "#a5b4fc"],
    cyan:   ["#0e7490", "#06b6d4", "#67e8f9"],
    violet: ["#6b21a8", "#9333ea", "#d8b4fe"],
    rose:   ["#9f1239", "#e11d48", "#fda4af"],
    amber:  ["#b45309", "#f59e0b", "#fcd34d"],
    emerald:["#047857", "#10b981", "#6ee7b7"],
    slate:  ["#1e293b", "#475569", "#94a3b8"],
    sky:    ["#0369a1", "#0ea5e9", "#7dd3fc"],
  };

  /**
   * Build an SVG data-URI illustration.
   * @param {string} glyph  key of GLYPHS
   * @param {string} tone   key of PALETTES
   * @param {number} v      variant index (changes composition)
   */
  function art(glyph, tone, v) {
    const p = PALETTES[tone] || PALETTES.indigo;
    const g = GLYPHS[glyph] || GLYPHS.default;
    const variant = v || 0;
    const angles = [135, 45, 200, 320];
    const a = angles[variant % angles.length];
    const rad = (a * Math.PI) / 180;
    const x2 = (50 + Math.cos(rad) * 50).toFixed(1);
    const y2 = (50 + Math.sin(rad) * 50).toFixed(1);
    const x1 = (50 - Math.cos(rad) * 50).toFixed(1);
    const y1 = (50 - Math.sin(rad) * 50).toFixed(1);
    const scale = [1, 0.86, 1.14, 0.94][variant % 4];
    const cx = [50, 58, 44, 52][variant % 4];
    const cy = [50, 46, 54, 50][variant % 4];

    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">` +
      `<defs><linearGradient id="g" x1="${x1}%" y1="${y1}%" x2="${x2}%" y2="${y2}%">` +
      `<stop offset="0" stop-color="${p[0]}"/><stop offset="0.55" stop-color="${p[1]}"/>` +
      `<stop offset="1" stop-color="${p[2]}"/></linearGradient>` +
      `<radialGradient id="s" cx="72%" cy="22%" r="62%">` +
      `<stop offset="0" stop-color="#ffffff" stop-opacity="0.42"/>` +
      `<stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient></defs>` +
      `<rect width="100" height="100" fill="url(#g)"/>` +
      `<rect width="100" height="100" fill="url(#s)"/>` +
      `<circle cx="${cx + 26}" cy="${cy + 34}" r="30" fill="#ffffff" opacity="0.09"/>` +
      `<circle cx="${cx - 30}" cy="${cy - 26}" r="18" fill="#ffffff" opacity="0.07"/>` +
      `<g transform="translate(${cx} ${cy}) scale(${(2.05 * scale).toFixed(2)}) translate(-12 -12)" ` +
      `fill="none" stroke="#ffffff" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" opacity="0.96">` +
      g +
      `</g></svg>`;

    return "data:image/svg+xml," + encodeURIComponent(svg);
  }

  function galleryArt(glyph, tone) {
    return [art(glyph, tone, 0), art(glyph, tone, 1), art(glyph, tone, 2), art(glyph, tone, 3)];
  }

  /* ---------- Photography (Unsplash) ----------
     Each product carries one curated Unsplash photo ID. The gallery is built by
     requesting four different crop anchors of that same photo, which reads like
     a real multi-angle product gallery while guaranteeing every shot is of the
     right product. If a photo fails to load (offline, blocked CDN) the SVG
     artwork in `fallbacks` is swapped in automatically.
     Photos are free to use under the Unsplash licence. */
  const CROPS = ["entropy", "top", "bottom", "right"];

  function photo(id, variant) {
    return (
      "https://images.unsplash.com/photo-" + id +
      "?auto=format&fit=crop&w=900&h=900&q=80&crop=" + CROPS[variant % CROPS.length]
    );
  }

  function galleryPhoto(id) {
    return [photo(id, 0), photo(id, 1), photo(id, 2), photo(id, 3)];
  }

  /* ---------- Review generator (deterministic) ---------- */
  const NAMES = [
    "Rohan Mehta", "Ananya Sharma", "Vikram Nair", "Priya Desai", "Arjun Kapoor",
    "Sneha Iyer", "Karan Bhatia", "Meera Joshi", "Aditya Rao", "Nisha Verma",
    "Sameer Khan", "Ishita Ghosh", "Rahul Menon", "Divya Reddy", "Tanvi Malhotra",
  ];
  const TITLES = [
    "Exactly what I hoped for", "Solid build, great value", "Impressed after a month",
    "Worth every rupee", "Good, with one small catch", "Better than the reviews said",
    "Premium feel, fair price", "Does the job brilliantly",
  ];
  const BODIES = [
    "Delivery was quick and the packaging felt genuinely premium. Build quality is a clear step up from what I was using before, and setup took under five minutes.",
    "I've been using this daily for about six weeks now. No complaints on performance — it handles everything I throw at it and still feels new.",
    "The finish is excellent and it looks more expensive than it is. Docked a star only because the manual could be clearer, but support answered quickly.",
    "Bought this after comparing three alternatives in the same range. This one won on comfort and battery life, and I'd buy it again.",
    "Great product overall. Works exactly as described, and the price during the sale made it an easy decision.",
    "Very happy with the purchase. The attention to detail is obvious once you hold it, and it has held up well to daily use.",
  ];

  function makeReviews(seed, count, avg) {
    const out = [];
    for (let i = 0; i < count; i++) {
      const s = (seed * 37 + i * 61) % 1000;
      const drift = i % 5 === 4 ? -1 : 0;
      const rating = Math.max(3, Math.min(5, Math.round(avg) + drift));
      const daysAgo = 3 + ((s * 7) % 260);
      const d = new Date(Date.now() - daysAgo * 86400000);
      out.push({
        id: `r${seed}-${i}`,
        name: NAMES[(s + i * 3) % NAMES.length],
        rating,
        title: TITLES[(s + i) % TITLES.length],
        body: BODIES[(s + i * 2) % BODIES.length],
        date: d.toISOString().slice(0, 10),
        verified: s % 4 !== 0,
        helpful: (s % 34) + 1,
      });
    }
    return out;
  }

  /* ---------- Categories ---------- */
  const CATEGORIES = [
    { id: "audio",     name: "Audio",       glyph: "headphones", blurb: "Headphones & speakers" },
    { id: "wearables", name: "Wearables",   glyph: "watch",      blurb: "Watches & bands" },
    { id: "computers", name: "Computers",   glyph: "laptop",     blurb: "Laptops & desks" },
    { id: "mobiles",   name: "Mobiles",     glyph: "phone",      blurb: "Phones & tablets" },
    { id: "cameras",   name: "Cameras",     glyph: "camera",     blurb: "Photo & drones" },
    { id: "lifestyle", name: "Lifestyle",   glyph: "sneaker",    blurb: "Fashion & home" },
  ];

  /* ---------- Catalogue ---------- */
  const RAW = [
    {
      id: 1, slug: "aurora-halo-pro-anc-headphones", title: "Halo Pro Wireless ANC Headphones",
      brand: "Aurora Audio", category: "audio", price: 18999, mrp: 26999, rating: 4.7, ratingCount: 1284,
      stock: 24, tags: ["bestseller", "new"], colors: ["Midnight", "Sandstone", "Sage"], sizes: [],
      glyph: "headphones", tone: "indigo", sold: 4200, releasedDaysAgo: 40,
      short: "Adaptive noise cancellation, 42-hour battery and studio-grade 40mm drivers.",
      highlights: [
        "Hybrid adaptive ANC with transparency mode",
        "42-hour playback, 5-minute quick charge for 6 hours",
        "40mm titanium-coated drivers tuned in-house",
        "Multipoint pairing across two devices",
      ],
      specs: {
        "Driver": "40 mm titanium-coated dynamic",
        "Battery life": "42 hours (ANC on)", "Charging": "USB-C, 5 min = 6 hrs",
        "Bluetooth": "5.3 with LDAC + AAC", "Weight": "268 g",
        "Water resistance": "IPX4", "Warranty": "2 years",
      },
    },
    {
      id: 2, slug: "aurora-pulse-air-earbuds", title: "Pulse Air True Wireless Earbuds",
      brand: "Aurora Audio", category: "audio", price: 7499, mrp: 11999, rating: 4.5, ratingCount: 3106,
      stock: 61, tags: ["bestseller"], colors: ["White", "Graphite"], sizes: [],
      glyph: "earbuds", tone: "cyan", sold: 9800, releasedDaysAgo: 150,
      short: "Feather-light buds with spatial audio and a 32-hour charging case.",
      highlights: [
        "Spatial audio with head tracking",
        "32 hours total with the compact case",
        "Four-mic array for crisp calls",
        "Wireless charging case, IPX5 rated",
      ],
      specs: {
        "Driver": "11 mm dynamic", "Battery life": "8 hrs + 24 hrs case",
        "Charging": "USB-C & Qi wireless", "Bluetooth": "5.3", "Weight": "4.6 g per bud",
        "Water resistance": "IPX5", "Warranty": "1 year",
      },
    },
    {
      id: 3, slug: "aurora-resonance-360-speaker", title: "Resonance 360 Portable Speaker",
      brand: "Aurora Audio", category: "audio", price: 12499, mrp: 15999, rating: 4.6, ratingCount: 742,
      stock: 12, tags: [], colors: ["Charcoal", "Clay"], sizes: [],
      glyph: "speaker", tone: "amber", sold: 2100, releasedDaysAgo: 220,
      short: "Room-filling 360° sound with 20 hours of battery and IP67 durability.",
      highlights: [
        "True 360° driver array with passive radiators",
        "20-hour battery, USB-C power delivery",
        "IP67 dust and water proof",
        "Stereo pair two speakers instantly",
      ],
      specs: {
        "Output": "40 W RMS", "Battery life": "20 hours", "Bluetooth": "5.2",
        "Durability": "IP67", "Weight": "980 g", "Warranty": "2 years",
      },
    },
    {
      id: 4, slug: "aurora-studio-desk-monitor", title: "Studio One Desktop Monitor Pair",
      brand: "Northbeam", category: "audio", price: 29999, mrp: 38999, rating: 4.8, ratingCount: 318,
      stock: 6, tags: ["premium"], colors: ["Walnut", "Black"], sizes: [],
      glyph: "monitor", tone: "slate", sold: 640, releasedDaysAgo: 300,
      short: "Near-field reference monitors with a hand-finished walnut cabinet.",
      highlights: [
        "5-inch woven cone with silk dome tweeter",
        "Class-D bi-amplification, 120 W total",
        "Balanced XLR, TRS and USB-C input",
        "Hand-finished real wood cabinet",
      ],
      specs: {
        "Power": "120 W total (bi-amped)", "Frequency response": "45 Hz – 24 kHz",
        "Inputs": "XLR, TRS, USB-C", "Cabinet": "MDF with walnut veneer",
        "Weight": "6.2 kg per unit", "Warranty": "3 years",
      },
    },
    {
      id: 5, slug: "aurora-chrono-s3-smartwatch", title: "Chrono S3 AMOLED Smartwatch",
      brand: "Aurora Wear", category: "wearables", price: 14999, mrp: 19999, rating: 4.4, ratingCount: 2210,
      stock: 38, tags: ["new"], colors: ["Titanium", "Obsidian", "Rose"], sizes: ["41 mm", "45 mm"],
      glyph: "watch", tone: "violet", sold: 5400, releasedDaysAgo: 25,
      short: "Always-on AMOLED, dual-band GPS and 14-day battery in a titanium case.",
      highlights: [
        "1.43\" always-on AMOLED at 466×466",
        "Dual-band GPS with offline maps",
        "14-day typical battery life",
        "Grade-5 titanium case, sapphire glass",
      ],
      specs: {
        "Display": "1.43\" AMOLED, 466×466", "Battery life": "14 days typical",
        "Case": "Grade-5 titanium", "Glass": "Sapphire crystal",
        "Sensors": "HR, SpO₂, ECG, skin temp", "Water resistance": "5 ATM", "Warranty": "2 years",
      },
    },
    {
      id: 6, slug: "aurora-band-flex-tracker", title: "Band Flex Fitness Tracker",
      brand: "Aurora Wear", category: "wearables", price: 3499, mrp: 5499, rating: 4.2, ratingCount: 4820,
      stock: 120, tags: ["deal"], colors: ["Black", "Coral", "Mint"], sizes: ["S/M", "L/XL"],
      glyph: "fitness", tone: "emerald", sold: 15200, releasedDaysAgo: 400,
      short: "A featherweight tracker with 21-day battery and 120 workout modes.",
      highlights: [
        "21-day battery on a single charge",
        "120 workout modes with auto-detection",
        "Sleep and stress tracking",
        "Swim-proof to 5 ATM",
      ],
      specs: {
        "Display": "1.1\" AMOLED", "Battery life": "21 days", "Weight": "24 g",
        "Sensors": "HR, SpO₂, accelerometer", "Water resistance": "5 ATM", "Warranty": "1 year",
      },
    },
    {
      id: 7, slug: "aurora-glide-ultra-laptop", title: "Glide Ultra 14 Laptop",
      brand: "Northbeam", category: "computers", price: 108999, mrp: 129999, rating: 4.8, ratingCount: 512,
      stock: 9, tags: ["premium", "bestseller"], colors: ["Space Grey", "Silver"], sizes: ["16GB / 512GB", "32GB / 1TB"],
      glyph: "laptop", tone: "slate", sold: 1400, releasedDaysAgo: 70,
      short: "A 1.19 kg magnesium chassis with a 3K 120 Hz display and 19-hour battery.",
      highlights: [
        "14\" 3K 120 Hz display, 500 nits",
        "1.19 kg magnesium-alloy chassis",
        "19-hour rated battery life",
        "Thunderbolt 4 ×2, full-size HDMI, SD reader",
      ],
      specs: {
        "Display": "14\" 3K (3072×1920) 120 Hz", "Memory": "16 GB / 32 GB LPDDR5X",
        "Storage": "512 GB / 1 TB NVMe", "Battery": "70 Wh, 19 hrs rated",
        "Ports": "2× Thunderbolt 4, HDMI 2.1, SD", "Weight": "1.19 kg", "Warranty": "2 years",
      },
    },
    {
      id: 8, slug: "aurora-tactile-mk2-keyboard", title: "Tactile MK2 Mechanical Keyboard",
      brand: "Northbeam", category: "computers", price: 8999, mrp: 12499, rating: 4.6, ratingCount: 1640,
      stock: 44, tags: [], colors: ["Ink", "Cream"], sizes: ["75%", "TKL"],
      glyph: "keyboard", tone: "indigo", sold: 3800, releasedDaysAgo: 190,
      short: "Gasket-mounted, hot-swappable and tuned for a deep, quiet thock.",
      highlights: [
        "Gasket mount with five-layer dampening",
        "Hot-swappable south-facing sockets",
        "Tri-mode: USB-C, Bluetooth, 2.4 GHz",
        "PBT double-shot keycaps",
      ],
      specs: {
        "Layout": "75% / TKL", "Switches": "Pre-lubed linear (hot-swap)",
        "Keycaps": "PBT double-shot", "Connectivity": "USB-C, BT 5.1, 2.4 GHz",
        "Battery": "4000 mAh", "Weight": "1.1 kg", "Warranty": "2 years",
      },
    },
    {
      id: 9, slug: "aurora-precision-mouse", title: "Precision Wireless Mouse",
      brand: "Northbeam", category: "computers", price: 5499, mrp: 7499, rating: 4.5, ratingCount: 980,
      stock: 73, tags: [], colors: ["Graphite", "Off-white"], sizes: [],
      glyph: "mouse", tone: "cyan", sold: 2900, releasedDaysAgo: 260,
      short: "26K-DPI sensor, magnetic scroll and 70 days between charges.",
      highlights: [
        "26,000 DPI optical sensor",
        "MagSpeed electromagnetic scroll wheel",
        "70-day battery on a full charge",
        "Multi-device switching for three machines",
      ],
      specs: {
        "Sensor": "26,000 DPI optical", "Buttons": "8 programmable",
        "Battery": "70 days", "Connectivity": "Bluetooth + 2.4 GHz dongle",
        "Weight": "89 g", "Warranty": "2 years",
      },
    },
    {
      id: 10, slug: "aurora-vista-4k-monitor", title: "Vista 27 4K Creator Monitor",
      brand: "Northbeam", category: "computers", price: 44999, mrp: 56999, rating: 4.7, ratingCount: 402,
      stock: 15, tags: ["premium"], colors: ["Black"], sizes: ["27\"", "32\""],
      glyph: "monitor", tone: "sky", sold: 890, releasedDaysAgo: 130,
      short: "Factory-calibrated 4K IPS with 99% DCI-P3 and 96 W USB-C power delivery.",
      highlights: [
        "4K IPS, 99% DCI-P3, Delta-E < 2",
        "96 W USB-C single-cable docking",
        "Factory calibration report included",
        "Height, tilt, swivel and pivot stand",
      ],
      specs: {
        "Panel": "27\" IPS 4K (3840×2160)", "Colour": "99% DCI-P3, 10-bit",
        "Refresh": "60 Hz", "Ports": "USB-C 96 W, 2× HDMI 2.1, DP 1.4",
        "Stand": "Height / tilt / swivel / pivot", "Warranty": "3 years",
      },
    },
    {
      id: 11, slug: "aurora-nova-x-smartphone", title: "Nova X 5G Smartphone",
      brand: "Aurora Mobile", category: "mobiles", price: 62999, mrp: 74999, rating: 4.6, ratingCount: 3410,
      stock: 31, tags: ["new", "bestseller"], colors: ["Aurora Blue", "Onyx", "Pearl"], sizes: ["128 GB", "256 GB", "512 GB"],
      glyph: "phone", tone: "violet", sold: 7600, releasedDaysAgo: 18,
      short: "A 6.7-inch 120 Hz LTPO panel, triple 50 MP cameras and 100 W charging.",
      highlights: [
        "6.7\" LTPO AMOLED, 1–120 Hz adaptive",
        "Triple 50 MP system with 5× periscope",
        "100 W wired, 50 W wireless charging",
        "Seven years of OS and security updates",
      ],
      specs: {
        "Display": "6.7\" LTPO AMOLED 120 Hz", "Rear camera": "50 MP + 50 MP UW + 50 MP 5×",
        "Front camera": "32 MP", "Battery": "5400 mAh, 100 W",
        "Storage": "128 / 256 / 512 GB", "Water resistance": "IP68", "Warranty": "1 year",
      },
    },
    {
      id: 12, slug: "aurora-nova-lite-smartphone", title: "Nova Lite 5G Smartphone",
      brand: "Aurora Mobile", category: "mobiles", price: 21999, mrp: 27999, rating: 4.3, ratingCount: 5120,
      stock: 88, tags: ["deal"], colors: ["Mist", "Forest"], sizes: ["128 GB", "256 GB"],
      glyph: "phone", tone: "emerald", sold: 12400, releasedDaysAgo: 210,
      short: "Flagship-feel design with a 5000 mAh cell and clean, ad-free software.",
      highlights: [
        "6.4\" AMOLED 120 Hz display",
        "5000 mAh battery, 67 W charging",
        "64 MP OIS main camera",
        "Clean software, zero bloatware",
      ],
      specs: {
        "Display": "6.4\" AMOLED 120 Hz", "Rear camera": "64 MP OIS + 8 MP UW",
        "Battery": "5000 mAh, 67 W", "Storage": "128 / 256 GB",
        "Water resistance": "IP54", "Warranty": "1 year",
      },
    },
    {
      id: 13, slug: "aurora-slate-11-tablet", title: "Slate 11 Pro Tablet",
      brand: "Aurora Mobile", category: "mobiles", price: 38999, mrp: 47999, rating: 4.5, ratingCount: 860,
      stock: 19, tags: [], colors: ["Graphite", "Silver"], sizes: ["128 GB", "256 GB"],
      glyph: "tablet", tone: "sky", sold: 1900, releasedDaysAgo: 95,
      short: "An 11-inch 144 Hz tablet with pen support and desktop-style multitasking.",
      highlights: [
        "11\" 144 Hz IPS, 500 nits",
        "4096-level pressure pen support",
        "Quad speakers tuned for stereo video",
        "Desktop-style windowed multitasking",
      ],
      specs: {
        "Display": "11\" 2560×1600 144 Hz", "Battery": "8500 mAh",
        "Storage": "128 / 256 GB", "Audio": "Quad speakers",
        "Accessories": "Pen and keyboard sold separately", "Warranty": "1 year",
      },
    },
    {
      id: 14, slug: "aurora-lens-m50-camera", title: "Lens M50 Mirrorless Camera",
      brand: "Meridian", category: "cameras", price: 84999, mrp: 99999, rating: 4.8, ratingCount: 276,
      stock: 7, tags: ["premium"], colors: ["Black", "Silver"], sizes: ["Body only", "With 24-70mm"],
      glyph: "camera", tone: "slate", sold: 520, releasedDaysAgo: 160,
      short: "A 33 MP full-frame sensor with 8-stop stabilisation and 4K/60 recording.",
      highlights: [
        "33 MP full-frame BSI sensor",
        "8-stop in-body stabilisation",
        "4K 60p 10-bit internal recording",
        "Weather-sealed magnesium body",
      ],
      specs: {
        "Sensor": "33 MP full-frame BSI CMOS", "Stabilisation": "8-stop IBIS",
        "Video": "4K 60p 10-bit 4:2:2", "Autofocus": "759-point phase detect",
        "Viewfinder": "3.68M-dot OLED", "Weight": "658 g (body)", "Warranty": "2 years",
      },
    },
    {
      id: 15, slug: "aurora-skyline-drone", title: "Skyline 4K Folding Drone",
      brand: "Meridian", category: "cameras", price: 54999, mrp: 68999, rating: 4.6, ratingCount: 388,
      stock: 11, tags: ["new"], colors: ["Grey"], sizes: ["Standard", "Fly More Kit"],
      glyph: "drone", tone: "cyan", sold: 740, releasedDaysAgo: 55,
      short: "34-minute flights, omnidirectional sensing and a 1-inch 4K sensor.",
      highlights: [
        "1-inch CMOS, 4K 60fps HDR video",
        "34-minute maximum flight time",
        "Omnidirectional obstacle sensing",
        "12 km transmission range",
      ],
      specs: {
        "Sensor": "1-inch CMOS 20 MP", "Video": "4K 60fps HDR",
        "Flight time": "34 minutes", "Range": "12 km",
        "Weight": "595 g", "Folded size": "180×97×84 mm", "Warranty": "1 year",
      },
    },
    {
      id: 16, slug: "aurora-focus-gimbal", title: "Focus 3-Axis Camera Gimbal",
      brand: "Meridian", category: "cameras", price: 16999, mrp: 21999, rating: 4.4, ratingCount: 214,
      stock: 26, tags: [], colors: ["Black"], sizes: [],
      glyph: "camera", tone: "indigo", sold: 610, releasedDaysAgo: 240,
      short: "Buttery three-axis stabilisation with a 12-hour battery and quick-release plate.",
      highlights: [
        "3-axis stabilisation up to 3.6 kg payload",
        "12-hour battery, USB-C fast charge",
        "Quick-release plate for fast swaps",
        "Follow, lock and POV modes",
      ],
      specs: {
        "Payload": "3.6 kg", "Battery": "12 hours", "Axes": "3 (pan, tilt, roll)",
        "Weight": "1.2 kg", "Warranty": "1 year",
      },
    },
    {
      id: 17, slug: "aurora-drift-runner-sneaker", title: "Drift Runner Everyday Sneakers",
      brand: "Kastle", category: "lifestyle", price: 6499, mrp: 8999, rating: 4.4, ratingCount: 1920,
      stock: 54, tags: ["bestseller"], colors: ["Bone", "Navy", "Olive"], sizes: ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"],
      glyph: "sneaker", tone: "amber", sold: 6300, releasedDaysAgo: 175,
      short: "A knit upper on a responsive foam midsole — comfortable from morning to night.",
      highlights: [
        "Recycled engineered knit upper",
        "Responsive dual-density foam midsole",
        "Removable moisture-wicking insole",
        "Rubber outsole with 4 mm lugs",
      ],
      specs: {
        "Upper": "Recycled engineered knit", "Midsole": "Dual-density EVA foam",
        "Outsole": "Natural rubber", "Drop": "8 mm", "Weight": "268 g (UK 8)", "Warranty": "6 months",
      },
    },
    {
      id: 18, slug: "aurora-terrain-shell-jacket", title: "Terrain 3-Layer Shell Jacket",
      brand: "Kastle", category: "lifestyle", price: 11999, mrp: 16999, rating: 4.6, ratingCount: 640,
      stock: 22, tags: [], colors: ["Black", "Rust", "Slate"], sizes: ["S", "M", "L", "XL", "XXL"],
      glyph: "jacket", tone: "emerald", sold: 1500, releasedDaysAgo: 120,
      short: "A fully seam-sealed 3-layer shell that packs into its own chest pocket.",
      highlights: [
        "3-layer waterproof membrane, 20K/20K",
        "Fully taped seams and storm flaps",
        "Packs into its own chest pocket",
        "Helmet-compatible adjustable hood",
      ],
      specs: {
        "Membrane": "3-layer, 20,000 mm / 20,000 g", "Seams": "Fully taped",
        "Weight": "410 g (M)", "Packed size": "22×14 cm", "Care": "Machine wash cold", "Warranty": "1 year",
      },
    },
    {
      id: 19, slug: "aurora-horizon-sunglasses", title: "Horizon Polarised Sunglasses",
      brand: "Kastle", category: "lifestyle", price: 4999, mrp: 7499, rating: 4.3, ratingCount: 1120,
      stock: 67, tags: ["deal"], colors: ["Tortoise", "Matte Black"], sizes: [],
      glyph: "sunglasses", tone: "rose", sold: 3400, releasedDaysAgo: 280,
      short: "Italian acetate frames with polarised, scratch-resistant CR-39 lenses.",
      highlights: [
        "Polarised CR-39 lenses, 100% UV400",
        "Hand-polished Italian acetate frame",
        "Scratch and smudge resistant coating",
        "Hard case and microfibre pouch included",
      ],
      specs: {
        "Lens": "Polarised CR-39, UV400", "Frame": "Italian acetate",
        "Lens width": "52 mm", "Bridge": "20 mm", "Weight": "31 g", "Warranty": "1 year",
      },
    },
    {
      id: 20, slug: "aurora-carry-commuter-backpack", title: "Carry Commuter Backpack 22L",
      brand: "Kastle", category: "lifestyle", price: 5999, mrp: 8499, rating: 4.7, ratingCount: 2240,
      stock: 41, tags: ["bestseller"], colors: ["Black", "Sand", "Navy"], sizes: ["22 L", "28 L"],
      glyph: "backpack", tone: "slate", sold: 5100, releasedDaysAgo: 200,
      short: "A weather-resistant daily pack with a suspended 16-inch laptop sleeve.",
      highlights: [
        "Suspended sleeve fits a 16\" laptop",
        "Weather-resistant 900D recycled shell",
        "Luggage pass-through strap",
        "Hidden RFID-safe valuables pocket",
      ],
      specs: {
        "Capacity": "22 L / 28 L", "Laptop": "Up to 16 inches",
        "Material": "900D recycled polyester", "Weight": "1.05 kg",
        "Water resistance": "DWR coated", "Warranty": "5 years",
      },
    },
    {
      id: 21, slug: "aurora-lumen-desk-lamp", title: "Lumen Adaptive Desk Lamp",
      brand: "Haven", category: "lifestyle", price: 7999, mrp: 10999, rating: 4.5, ratingCount: 530,
      stock: 33, tags: [], colors: ["White", "Black"], sizes: [],
      glyph: "lamp", tone: "amber", sold: 1300, releasedDaysAgo: 145,
      short: "Auto-dimming task light with a flicker-free, eye-comfort certified panel.",
      highlights: [
        "Ambient light sensor auto-dims the panel",
        "2700K–6500K adjustable colour temperature",
        "Flicker-free, TÜV eye-comfort certified",
        "USB-C charging port in the base",
      ],
      specs: {
        "Brightness": "1000 lumens max", "Colour temp": "2700K – 6500K",
        "Power": "18 W", "Extras": "USB-C 18 W output", "Warranty": "2 years",
      },
    },
    {
      id: 22, slug: "aurora-brew-precision-kettle", title: "Brew Precision Electric Kettle",
      brand: "Haven", category: "lifestyle", price: 6499, mrp: 8999, rating: 4.6, ratingCount: 1410,
      stock: 0, tags: [], colors: ["Stainless", "Matte Black"], sizes: [],
      glyph: "kettle", tone: "rose", sold: 2700, releasedDaysAgo: 320,
      short: "Degree-accurate temperature control with a gooseneck spout for pour-over.",
      highlights: [
        "±1°C temperature accuracy",
        "Gooseneck spout for controlled pours",
        "60-minute hold-temperature mode",
        "Food-grade 304 stainless interior",
      ],
      specs: {
        "Capacity": "1.0 L", "Temperature range": "40°C – 100°C",
        "Power": "1200 W", "Material": "304 stainless steel",
        "Extras": "Hold temp 60 min", "Warranty": "2 years",
      },
    },
    {
      id: 23, slug: "aurora-ember-eau-de-parfum", title: "Ember Eau de Parfum 100ml",
      brand: "Haven", category: "lifestyle", price: 8999, mrp: 12999, rating: 4.4, ratingCount: 890,
      stock: 48, tags: ["new"], colors: [], sizes: ["50 ml", "100 ml"],
      glyph: "perfume", tone: "violet", sold: 2050, releasedDaysAgo: 30,
      short: "Smoked cedar, pink pepper and warm amber — an all-season signature.",
      highlights: [
        "Top notes: pink pepper, bergamot",
        "Heart: smoked cedar, orris root",
        "Base: amber, vetiver, tonka bean",
        "8–10 hour projection",
      ],
      specs: {
        "Concentration": "Eau de Parfum (18%)", "Size": "50 ml / 100 ml",
        "Family": "Woody amber", "Longevity": "8 – 10 hours",
        "Made in": "Grasse, France", "Warranty": "Not applicable",
      },
    },
    {
      id: 24, slug: "aurora-craft-of-design-book", title: "The Craft of Design — Hardcover",
      brand: "Haven", category: "lifestyle", price: 2499, mrp: 3499, rating: 4.9, ratingCount: 410,
      stock: 95, tags: ["deal"], colors: [], sizes: [],
      glyph: "book", tone: "sky", sold: 1800, releasedDaysAgo: 360,
      short: "320 pages on the principles behind objects that last a lifetime.",
      highlights: [
        "320 pages, Smyth-sewn binding",
        "Over 180 original photographs",
        "Interviews with 14 working designers",
        "Printed on FSC-certified uncoated stock",
      ],
      specs: {
        "Pages": "320", "Binding": "Hardcover, Smyth-sewn",
        "Dimensions": "240 × 190 mm", "Language": "English",
        "Publisher": "Haven Press", "Warranty": "Not applicable",
      },
    },
  ];

  /* Curated Unsplash photo ID per product id */
  const PHOTOS = {
    1:  "1505740420928-5e560c06d30e",   // over-ear headphones
    2:  "1590658268037-6bf12165a8df",   // wireless earbuds
    3:  "1608043152269-423dbba4e7e1",   // portable speaker
    4:  "1531104985437-603d6490e6d4",   // wooden studio monitors
    5:  "1660844817855-3ecc7ef21f12",   // smartwatch
    6:  "1620213391117-0d169a917221",   // fitness band
    7:  "1525547719571-a2d4ac8945e2",   // laptop
    8:  "1635987391914-cb84b567e68f",   // mechanical keyboard
    9:  "1527864550417-7fd91fc51a46",   // wireless mouse
    10: "1529767203443-a617595c8825",   // desktop monitor
    11: "1592890288564-76628a30a657",   // smartphone
    12: "1511707171634-5f897ff02aa9",   // smartphone (budget)
    13: "1625864667534-aa5208d45a87",   // tablet
    14: "1495707902641-75cac588d2e9",   // camera
    15: "1507582020474-9a35b7d455d9",   // drone
    16: "1675201001248-e435a2762aae",   // gimbal / rig
    17: "1693242804347-38b4382b3c4d",   // sneakers
    18: "1635968691555-cb542a102cc9",   // shell jacket
    19: "1572635196237-14b3f281503f",   // sunglasses
    20: "1622560480654-d96214fdc887",   // backpack
    21: "1621177555452-bedbe4c28879",   // desk lamp
    22: "1681246482356-2debdee7ba79",   // kettle
    23: "1679106770086-f4355693be1b",   // perfume
    24: "1519764340700-3db40311f21e",   // hardcover book
  };

  /* ---------- Enrich ---------- */
  const PRODUCTS = RAW.map((p) => {
    const fallbacks = galleryArt(p.glyph, p.tone);
    const images = PHOTOS[p.id] ? galleryPhoto(PHOTOS[p.id]) : fallbacks;
    const reviewCount = Math.min(8, 3 + (p.id % 5));
    return Object.assign({}, p, {
      images,
      fallbacks,
      fallback: fallbacks[0],
      photoId: PHOTOS[p.id] || null,
      thumb: images[0],
      discount: Math.round(((p.mrp - p.price) / p.mrp) * 100),
      inStock: p.stock > 0,
      reviews: makeReviews(p.id, reviewCount, p.rating),
      createdAt: Date.now() - p.releasedDaysAgo * 86400000,
    });
  });

  const BRANDS = Array.from(new Set(PRODUCTS.map((p) => p.brand))).sort();

  global.AURORA_DATA = {
    products: PRODUCTS,
    categories: CATEGORIES,
    brands: BRANDS,
    art,
    /* Coupon codes accepted at checkout */
    coupons: {
      AURORA10:  { type: "percent", value: 10, min: 2000,  label: "10% off orders over ₹2,000" },
      WELCOME500:{ type: "flat",    value: 500, min: 4000, label: "₹500 off orders over ₹4,000" },
      FESTIVE20: { type: "percent", value: 20, min: 15000, label: "20% off orders over ₹15,000" },
      FREESHIP:  { type: "ship",    value: 0,   min: 0,    label: "Free express shipping" },
    },
    config: {
      currency: "INR",
      locale: "en-IN",
      freeShippingThreshold: 4999,
      shippingFee: 149,
      expressFee: 349,
      taxRate: 0.18,
      pageSize: 8,
    },
  };
})(window);
