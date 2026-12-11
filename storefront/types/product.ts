import { z } from "zod";

export const SizeCodeSchema = z.enum(["XS", "S", "M", "L", "XL", "XXL", "28", "30", "32", "34", "36"]);
export type SizeCode = z.infer<typeof SizeCodeSchema>;

export const SizeStockSchema = z.object({
  size: SizeCodeSchema,
  stock: z.number().int().min(0),
});
export type SizeStock = z.infer<typeof SizeStockSchema>;

export const ProductColorSchema = z.object({
  name: z.string().min(1),
  hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
});
export type ProductColor = z.infer<typeof ProductColorSchema>;

export const ProductSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
  price: z.number().int().positive(),
  mrp: z.number().int().positive(),
  discountPercent: z.number().min(0).max(90),
  images: z.array(z.string().url()).min(1),
  category: z.string().min(1),
  subCategory: z.string().min(1),
  sizes: z.array(SizeStockSchema).min(1),
  colors: z.array(ProductColorSchema).min(1),
  fabric: z.string().min(1),
  fit: z.string().min(1),
  rating: z.number().min(0).max(5),
  tags: z.array(z.string()),
  isNew: z.boolean(),
  isBestseller: z.boolean(),
});
export type Product = z.infer<typeof ProductSchema>;

export const CategorySchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
  image: z.string().url(),
  productCount: z.number().int().min(0),
});
export type Category = z.infer<typeof CategorySchema>;

export const BannerVariantSchema = z.enum(["hero", "promo"]);
export type BannerVariant = z.infer<typeof BannerVariantSchema>;

export const BannerSchema = z.object({
  id: z.string().min(1),
  variant: BannerVariantSchema,
  eyebrow: z.string().optional(),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  ctaLabel: z.string().min(1),
  ctaHref: z.string().min(1),
  image: z.string().url(),
  mobileImage: z.string().url().optional(),
  accentColor: z.string().optional(),
});
export type Banner = z.infer<typeof BannerSchema>;

export const StoreLocationSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  city: z.string().min(1),
  state: z.string().min(1),
  address: z.string().min(1),
  pincode: z.string().regex(/^\d{6}$/),
  phone: z.string().min(1),
  hours: z.string().min(1),
  isFlagship: z.boolean(),
  lat: z.number(),
  lng: z.number(),
});
export type StoreLocation = z.infer<typeof StoreLocationSchema>;

export const ProductSortSchema = z.enum([
  "featured",
  "newest",
  "price_asc",
  "price_desc",
  "discount_desc",
  "rating",
]);
export type ProductSort = z.infer<typeof ProductSortSchema>;

export interface ProductQueryParams {
  category?: string;
  size?: SizeCode;
  sizes?: SizeCode[];
  colors?: string[];
  priceRange?: [number, number];
  minDiscount?: number;
  fits?: string[];
  fabrics?: string[];
  inStockOnly?: boolean;
  sort?: ProductSort;
  page?: number;
  limit?: number;
  q?: string;
}

export interface ProductFilterFacets {
  sizes: SizeCode[];
  colors: ProductColor[];
  fits: string[];
  fabrics: string[];
  minPrice: number;
  maxPrice: number;
}

export interface PaginatedProductsResult {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
