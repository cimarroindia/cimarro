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
  image?: string;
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
  {
    id: "shop-all",
    label: "SHOP ALL",
    href: "/collections/all",
    image:
      "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/hero.jpg",
  },
  {
    id: "bestsellers",
    label: "BESTSELLERS",
    href: "/collections/bestsellers",
    image:
      "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/shirts.jpg",
  },
  {
    id: "shirts",
    label: "SHIRTS",
    href: "/collections/shirts",
    image:
      "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/shirts.jpg",
    children: [
      { id: "all-shirts", label: "All Shirts", href: "/collections/shirts" },
      { id: "linen-shirts", label: "Linen Shirts", href: "/collections/linen-edit" },
    ],
  },
  {
    id: "bootcut-jeans",
    label: "BOOTCUT JEANS",
    href: "/collections/bootcut-jeans",
    image:
      "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/bootcut.jpg",
    badge: { text: "NEW", variant: "new" },
  },
  {
    id: "polos",
    label: "POLO T-SHIRTS",
    href: "/collections/polos",
    image:
      "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/polos.jpg",
  },
  {
    id: "hoodies",
    label: "HOODIES",
    href: "/collections/hoodies",
    image:
      "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/hoodies.jpg",
  },
  {
    id: "t-shirts",
    label: "T-SHIRTS",
    href: "/collections/t-shirts",
    image:
      "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/tshirts.jpg",
  },
  {
    id: "gym-clothes",
    label: "GYM CLOTHES",
    href: "/collections/gym-activewear",
    image:
      "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/gym.jpg",
  },
  {
    id: "trousers",
    label: "TROUSERS",
    href: "/collections/trousers",
    image:
      "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/trousers.jpg",
  },
  {
    id: "outerwear",
    label: "OUTERWEAR",
    href: "/collections/outerwear",
    image:
      "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/outerwear.jpg",
    children: [
      { id: "all-outerwear", label: "All Outerwear", href: "/collections/outerwear" },
      { id: "hoodies-sub", label: "Hoodies", href: "/collections/hoodies" },
    ],
  },
  {
    id: "linen-edit",
    label: "LINEN EDIT",
    href: "/collections/linen-edit",
    image:
      "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/linen.jpg",
  },
];
