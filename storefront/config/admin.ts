export const adminConfig = {
  eyebrow: "CIMARRO ADMIN",
  title: "Catalog & Inventory Studio",
  navItems: [
    { id: "overview", label: "Overview" },
    { id: "catalog", label: "Catalog Uploads" },
    { id: "inventory", label: "Inventory" },
    { id: "categories", label: "Categories" },
    { id: "reels", label: "Shop the Look Reels" },
    { id: "reviews", label: "Reviews" },
  ] as const,
  seed: {
    heading: "Supabase Live Catalog Status",
    description:
      "Verify live row counts across categories, products, banners, and stores in your Supabase database.",
    buttonLabel: "Verify Supabase Catalog",
    seedingLabel: "Checking Supabase...",
    successToast: "Supabase catalog verified",
  },
  menswearPresets: {
    hsnCodes: [
      { value: "6205", label: "6205 — Men's Shirts" },
      { value: "6109", label: "6109 — T-Shirts & Polos" },
      { value: "6203", label: "6203 — Trousers, Jeans & Shorts" },
      { value: "6112", label: "6112 — Gym & Activewear" },
      { value: "6201", label: "6201 — Outerwear & Jackets" },
    ],
    gstRates: [
      { value: "5", label: "5% GST (Apparel ≤ ₹1,000)" },
      { value: "12", label: "12% GST (Apparel > ₹1,000)" },
    ],
    fabrics: [
      "100% Combed Cotton",
      "100% European Flax Linen",
      "Dry-Fit Poly-Spandex (Gym)",
      "13oz Stretch Denim",
      "Cotton Twill",
      "Merino Wool Blend",
    ],
    fits: [
      "Tailored Fit",
      "Regular Fit",
      "Relaxed Fit",
      "Slim Tapered",
      "Athletic / Gym Fit",
      "Boxy Fit",
    ],
    imageGuidelines: [
      "Use clean portrait photos (3:4 ratio, e.g. 600×800 or 900×1200).",
      "No watermarks or promotional text overlays on primary images.",
      "Solo garment or model shot on neutral studio backdrop.",
    ],
  },
} as const;
