export interface TrendingTabConfig {
  id: string;
  label: string;
  category?: string;
}

export const homeConfig = {
  categorySection: {
    eyebrow: "SHOP BY",
    title: "CATEGORY",
    shopAllLabel: "SHOP ALL",
    shopAllHref: "/menu",
  },
  promoStrip: {
    eyebrow: "LAST FEW BESTSELLERS LEFT",
    title: "UP TO 30% OFF",
    href: "/collections/bestsellers",
  },
  editorialBanner: {
    title: "STRIPED SHIRTS",
    tagline: "Timeless lines, always in style",
    ctaLabel: "Shop Shirts",
    href: "/collections/shirts",
    image: "https://picsum.photos/seed/cimarro-editorial-shirts/1600/900",
  },
  promoTiles: [
    {
      id: "tile-linen",
      eyebrow: "SUMMER EDIT",
      title: "100% Flax Linen",
      href: "/collections/linen-edit",
      image: "https://picsum.photos/seed/cimarro-tile-linen/800/800",
    },
    {
      id: "tile-denim",
      eyebrow: "ATELIER",
      title: "Raw & Washed Denim",
      href: "/collections/denim",
      image: "https://picsum.photos/seed/cimarro-tile-denim/800/800",
    },
  ],
  trendingSection: {
    eyebrow: "CURATED",
    title: "TRENDING",
    viewAllLabel: "View all",
    emptyTitle: "No products found",
    emptyDescription: "Try selecting another category tab.",
    errorTitle: "Could not load products",
    errorDescription: "Please try again in a moment.",
    retryLabel: "Retry",
    tabs: [
      { id: "all", label: "ALL" },
      { id: "shirts", label: "SHIRTS", category: "shirts" },
      { id: "denim", label: "JEANS", category: "denim" },
      { id: "t-shirts", label: "T-SHIRTS", category: "t-shirts" },
      { id: "outerwear", label: "JACKETS", category: "outerwear" },
      { id: "polos", label: "POLOS", category: "polos" },
      { id: "trousers", label: "TROUSERS", category: "trousers" },
    ] as readonly TrendingTabConfig[],
  },
  newArrivalsSection: {
    eyebrow: "JUST LANDED",
    title: "NEW ARRIVALS",
    viewAllLabel: "View all",
    viewAllHref: "/new",
  },
  quickAdd: {
    sheetTitle: "Select Size",
    addToBagLabel: "Add to Bag",
    addedToast: "Added to bag",
    quickAddAriaPrefix: "Quick add",
    wishlistAriaAdd: "Add to wishlist",
    wishlistAriaRemove: "Remove from wishlist",
  },
  trustRow: [
    { id: "delivery", label: "Free delivery over ₹999" },
    { id: "returns", label: "7-day returns" },
    { id: "cod", label: "COD available" },
    { id: "secure", label: "Secure payments" },
  ],
} as const;
