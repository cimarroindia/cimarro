import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type {
  Banner,
  Category,
  Product,
  ProductColor,
  StoreLocation,
} from "@/types";

let cachedClient: SupabaseClient | null = null;

/**
 * Returns a stateless Supabase client using public env credentials.
 * Safe for both Server Components and Client Components.
 */
export function getSupabasePublicClient(): SupabaseClient {
  if (cachedClient) {
    return cachedClient;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY."
    );
  }

  cachedClient = createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return cachedClient;
}

export interface CategoryRow {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  product_count: number;
}

export interface ProductRow {
  id: string;
  slug: string;
  name: string;
  description: string;
  price: number;
  mrp: number;
  discount_percent: number;
  images: string[];
  category: string;
  sub_category: string;
  sizes: Product["sizes"];
  colors: ProductColor[];
  fabric: string;
  fit: string;
  rating: number;
  tags: string[];
  is_new: boolean;
  is_bestseller: boolean;
}

export interface BannerRow {
  id: string;
  variant: "hero" | "promo";
  eyebrow: string;
  title: string;
  subtitle: string;
  cta_label: string;
  cta_href: string;
  image: string;
  mobile_image: string;
  accent_color: string | null;
}

export interface StoreRow {
  id: string;
  name: string;
  city: string;
  state: string;
  address: string;
  pincode: string;
  phone: string;
  hours: string;
  is_flagship: boolean;
  lat: number;
  lng: number;
}

export function mapCategoryRow(row: CategoryRow): Category {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    image: row.image,
    productCount: row.product_count,
  };
}

export function mapProductRow(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    price: row.price,
    mrp: row.mrp,
    discountPercent: row.discount_percent,
    images: Array.isArray(row.images) ? row.images : [],
    category: row.category,
    subCategory: row.sub_category,
    sizes: Array.isArray(row.sizes) ? row.sizes : [],
    colors: Array.isArray(row.colors) ? row.colors : [],
    fabric: row.fabric,
    fit: row.fit,
    rating: Number(row.rating),
    tags: Array.isArray(row.tags) ? row.tags : [],
    isNew: row.is_new,
    isBestseller: row.is_bestseller,
  };
}

export function mapBannerRow(row: BannerRow): Banner {
  return {
    id: row.id,
    variant: row.variant,
    eyebrow: row.eyebrow,
    title: row.title,
    subtitle: row.subtitle,
    ctaLabel: row.cta_label,
    ctaHref: row.cta_href,
    image: row.image,
    mobileImage: row.mobile_image,
    accentColor: row.accent_color ?? undefined,
  };
}

export function mapStoreRow(row: StoreRow): StoreLocation {
  return {
    id: row.id,
    name: row.name,
    city: row.city,
    state: row.state,
    address: row.address,
    pincode: row.pincode,
    phone: row.phone,
    hours: row.hours,
    isFlagship: row.is_flagship,
    lat: Number(row.lat),
    lng: Number(row.lng),
  };
}
