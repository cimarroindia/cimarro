import type { ProductSort, SizeCode } from "@/types";

export const sortOptions: { value: ProductSort; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest First" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
];

export const priceRangePresets: { label: string; range: [number, number] }[] = [
  { label: "Under ₹999", range: [0, 999] },
  { label: "₹1,000 – ₹1,999", range: [1000, 1999] },
  { label: "₹2,000 – ₹2,999", range: [2000, 2999] },
  { label: "₹3,000 & Above", range: [3000, 10000] },
];

export const topwearSizes: SizeCode[] = ["XS", "S", "M", "L", "XL", "XXL"];
export const bottomwearSizes: SizeCode[] = ["28", "30", "32", "34", "36"];

export interface MenuSubCategory {
  id: string;
  label: string;
  href: string;
}

export interface MenuCategoryItem {
  id: string;
  label: string;
  href: string;
  badge?: {
    text: string;
    variant: "new" | "promo";
  };
  children?: readonly MenuSubCategory[];
}

export interface MenuStoryCard {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  image: string;
}

export const menuSearchPlaceholders: readonly string[] = [
  'Search "POLO SHIRTS"',
  'Search "CARGO PANTS"',
  'Search "LINEN SHIRTS"',
  'Search "OVERSHIRTS"',
];

export const menuStoryCards: readonly MenuStoryCard[] = [
  {
    id: "story-new-in",
    title: "NEW IN",
    subtitle: "AW26 Drop",
    href: "/new",
    image: "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/hero.jpg",
  },
  {
    id: "story-linen",
    title: "LINEN EDIT",
    subtitle: "100% Flax",
    href: "/collections/linen-edit",
    image: "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/linen.jpg",
  },
  {
    id: "story-denim",
    title: "BOOTCUT DENIM",
    subtitle: "13oz Indigo",
    href: "/collections/bootcut-jeans",
    image: "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/bootcut.jpg",
  },
  {
    id: "story-coords",
    title: "GYM & ACTIVEWEAR",
    subtitle: "Dry-Fit Sets",
    href: "/collections/gym-activewear",
    image: "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/gym.jpg",
  },
];

export const menuCategoryList: readonly MenuCategoryItem[] = [
  { id: "shop-all", label: "SHOP ALL", href: "/collections/all" },
  { id: "bestsellers", label: "BESTSELLERS", href: "/collections/bestsellers" },
  {
    id: "outerwear",
    label: "OUTERWEAR",
    href: "/collections/outerwear",
    children: [
      { id: "jackets", label: "Jackets", href: "/collections/outerwear" },
      { id: "bombers", label: "Bombers", href: "/collections/outerwear" },
      { id: "coats", label: "Coats", href: "/collections/outerwear" },
    ],
  },
  { id: "shirts", label: "SHIRTS", href: "/collections/shirts" },
  { id: "t-shirts-polo", label: "T-SHIRTS | POLO", href: "/collections/t-shirts" },
  { id: "jeans", label: "JEANS", href: "/collections/denim" },
  { id: "trousers", label: "TROUSERS", href: "/collections/trousers" },
  {
    id: "innerwear",
    label: "INNERWEAR",
    href: "/collections/t-shirts",
    badge: { text: "NEW", variant: "new" },
  },
  { id: "footwear", label: "FOOTWEAR", href: "/collections/footwear" },
  { id: "cargo-pants", label: "CARGO PANTS", href: "/collections/trousers" },
  { id: "joggers", label: "JOGGERS", href: "/collections/trousers" },
  { id: "shorts", label: "SHORTS", href: "/collections/shorts" },
  { id: "overshirts", label: "OVERSHIRTS", href: "/collections/shirts" },
  {
    id: "perfumes",
    label: "PERFUMES",
    href: "/collections/perfumes",
    badge: { text: "FLAT 50% OFF", variant: "promo" },
  },
  {
    id: "accessories",
    label: "ACCESSORIES",
    href: "/collections/accessories",
    children: [
      { id: "belts", label: "Belts", href: "/collections/accessories" },
      { id: "caps", label: "Caps", href: "/collections/accessories" },
      { id: "wallets", label: "Wallets", href: "/collections/accessories" },
      { id: "sunglasses", label: "Sunglasses", href: "/collections/accessories" },
    ],
  },
  { id: "bags", label: "BAGS", href: "/collections/accessories" },
];
