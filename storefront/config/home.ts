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
    image: "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/shirts.jpg",
  },
  editorialTrio: [
    {
      id: "trio-1",
      title: "HAND EMBROIDERED",
      tagline: "Texture that does the talking.",
      href: "/collections/shirts",
      image: "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/shirts.jpg",
    },
    {
      id: "trio-2",
      title: "JACQUARD SHIRTS",
      tagline: "Woven patterns. Rich texture.",
      href: "/collections/shirts",
      image: "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/polos.jpg",
    },
    {
      id: "trio-3",
      title: "STRIPED SHIRTS",
      tagline: "Timeless lines, always in style.",
      href: "/collections/shirts",
      image: "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/linen.jpg",
    },
  ],
  promoTiles: [
    {
      id: "tile-linen",
      eyebrow: "SUMMER EDIT",
      title: "100% Flax Linen",
      href: "/collections/linen-edit",
      image: "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/linen.jpg",
    },
    {
      id: "tile-denim",
      eyebrow: "ATELIER",
      title: "Bootcut & Raw Denim",
      href: "/collections/bootcut-jeans",
      image: "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/bootcut.jpg",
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
  reelsSection: {
    title: "Shop the look",
    emptyText: "Upload your first reel in Admin → Reels.",
  },
  videoReviewsSection: {
    title: "Let customers speak for us",
    ratingSummary: "4.6",
  },
} as const;
