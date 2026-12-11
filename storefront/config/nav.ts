export interface NavLink {
  label: string;
  href: string;
  image?: string;
  children?: NavLink[];
}

export interface MegaMenuCategory extends NavLink {
  featured: NavLink[];
}

export interface BottomNavTabConfig {
  id: "home" | "menu" | "new" | "bag" | "stores";
  label: string;
  href: string;
}

export const headerNavLinks: MegaMenuCategory[] = [
  {
    label: "New",
    href: "/new",
    featured: [
      { label: "Autumn / Winter 26", href: "/collections/new-arrivals" },
      { label: "The Linen Edit", href: "/collections/linen-edit" },
      { label: "Bestsellers", href: "/collections/bestsellers" },
    ],
  },
  {
    label: "Shirts",
    href: "/collections/shirts",
    featured: [
      { label: "Poplin & Formal", href: "/collections/shirts" },
      { label: "Oxford & Casual", href: "/collections/shirts" },
      { label: "Linen Shirts", href: "/collections/linen-edit" },
    ],
  },
  {
    label: "T-Shirts & Polos",
    href: "/collections/t-shirts",
    featured: [
      { label: "240 GSM Core Tees", href: "/collections/t-shirts" },
      { label: "Knit Polos", href: "/collections/polos" },
    ],
  },
  {
    label: "Bottoms",
    href: "/collections/trousers",
    featured: [
      { label: "Pleated Trousers", href: "/collections/trousers" },
      { label: "Raw & Washed Denim", href: "/collections/denim" },
      { label: "Stretch Chinos", href: "/collections/chinos" },
      { label: "Summer Shorts", href: "/collections/shorts" },
    ],
  },
  {
    label: "Outerwear",
    href: "/collections/outerwear",
    featured: [
      { label: "Chore Jackets", href: "/collections/outerwear" },
      { label: "Knitwear", href: "/collections/knitwear" },
      { label: "Co-Ords", href: "/collections/co-ords" },
    ],
  },
  {
    label: "Reels",
    href: "/stores",
    featured: [],
  },
];

export const mobileBottomNavTabs: readonly BottomNavTabConfig[] = [
  { id: "home", label: "Home", href: "/" },
  { id: "menu", label: "Menu", href: "/menu" },
  { id: "new", label: "New", href: "/new" },
  { id: "bag", label: "Bag", href: "/bag" },
  { id: "stores", label: "Reels", href: "/stores" },
];

export const sideDrawerCategories: NavLink[] = [
  {
    label: "New Arrivals",
    href: "/new",
    image:
      "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/hero.jpg",
  },
  {
    label: "Shirts",
    href: "/collections/shirts",
    image:
      "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/shirts.jpg",
    children: [
      { label: "All Shirts", href: "/collections/shirts" },
      { label: "Linen Shirts", href: "/collections/linen-edit" },
    ],
  },
  {
    label: "T-Shirts",
    href: "/collections/t-shirts",
    image:
      "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/tshirts.jpg",
  },
  {
    label: "Polo T-Shirts",
    href: "/collections/polos",
    image:
      "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/polos.jpg",
  },
  {
    label: "Hoodies",
    href: "/collections/hoodies",
    image:
      "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/hoodies.jpg",
  },
  {
    label: "Bootcut Jeans",
    href: "/collections/bootcut-jeans",
    image:
      "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/bootcut.jpg",
  },
  {
    label: "Trousers",
    href: "/collections/trousers",
    image:
      "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/trousers.jpg",
  },
  {
    label: "Gym Clothes",
    href: "/collections/gym-activewear",
    image:
      "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/gym.jpg",
  },
  {
    label: "Outerwear",
    href: "/collections/outerwear",
    image:
      "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/outerwear.jpg",
    children: [
      { label: "All Outerwear", href: "/collections/outerwear" },
      { label: "Hoodies", href: "/collections/hoodies" },
    ],
  },
  {
    label: "Linen Edit",
    href: "/collections/linen-edit",
    image:
      "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/linen.jpg",
  },
];

export const sideDrawerHelpLinks: NavLink[] = [
  { label: "Find a Store", href: "/stores" },
  { label: "Wishlist", href: "/wishlist" },
  { label: "My Account", href: "/account" },
  { label: "Catalog Studio", href: "/admin" },
  { label: "Design System", href: "/design-system" },
];

export const footerSections: { id: string; title: string; links: NavLink[] }[] = [
  {
    id: "shop",
    title: "Shop",
    links: [
      { label: "New Arrivals", href: "/new" },
      { label: "Shirts", href: "/collections/shirts" },
      { label: "Trousers", href: "/collections/trousers" },
      { label: "Denim", href: "/collections/denim" },
      { label: "Linen Edit", href: "/collections/linen-edit" },
    ],
  },
  {
    id: "help",
    title: "Help",
    links: [
      { label: "Track Order", href: "/orders" },
      { label: "Returns & Exchanges", href: "/returns" },
      { label: "Shipping Policy", href: "/shipping" },
      { label: "Size Guide", href: "/size-guide" },
      { label: "FAQ", href: "/faq" },
      { label: "Contact Us", href: "/contact" },
    ],
  },
  {
    id: "company",
    title: "Company",
    links: [
      { label: "About Cimarro", href: "/about" },
      { label: "Flagship Stores", href: "/stores" },
      { label: "Catalog Studio", href: "/admin" },
      { label: "Design System", href: "/design-system" },
    ],
  },
  {
    id: "policies",
    title: "Policies",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Use", href: "/terms" },
      { label: "Shipping Policy", href: "/shipping" },
      { label: "Returns Policy", href: "/returns" },
    ],
  },
];
