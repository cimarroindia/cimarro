import productsData from "@/data/products.json";
import type {
  PaginatedProductsResult,
  Product,
  ProductColor,
  ProductFilterFacets,
  ProductQueryParams,
  SizeCode,
} from "@/types";
import { simulateLatency } from "./delay";

const products = productsData as Product[];

function applyProductFilters(
  source: readonly Product[],
  params: ProductQueryParams
): Product[] {
  const {
    category,
    size,
    sizes,
    colors,
    priceRange,
    minDiscount,
    fits,
    fabrics,
    inStockOnly,
    sort = "featured",
    q,
  } = params;

  let filtered = [...source];

  if (category && category !== "all") {
    if (category === "new-arrivals" || category === "new") {
      filtered = filtered.filter((p) => p.isNew);
    } else if (category === "bestsellers") {
      filtered = filtered.filter((p) => p.isBestseller);
    } else {
      filtered = filtered.filter((p) => p.category === category);
    }
  }

  const activeSizes = sizes && sizes.length > 0 ? sizes : size ? [size] : [];
  if (activeSizes.length > 0) {
    filtered = filtered.filter((p) =>
      p.sizes.some((s) => activeSizes.includes(s.size) && s.stock > 0)
    );
  }

  if (colors && colors.length > 0) {
    const colorSet = new Set(colors.map((c) => c.toLowerCase()));
    filtered = filtered.filter((p) =>
      p.colors.some((c) => colorSet.has(c.name.toLowerCase()))
    );
  }

  if (priceRange) {
    const [minPrice, maxPrice] = priceRange;
    filtered = filtered.filter(
      (p) => p.price >= minPrice && p.price <= maxPrice
    );
  }

  if (typeof minDiscount === "number" && minDiscount > 0) {
    filtered = filtered.filter((p) => p.discountPercent >= minDiscount);
  }

  if (fits && fits.length > 0) {
    const fitSet = new Set(fits.map((f) => f.toLowerCase()));
    filtered = filtered.filter((p) => fitSet.has(p.fit.toLowerCase()));
  }

  if (fabrics && fabrics.length > 0) {
    const fabricSet = new Set(fabrics.map((f) => f.toLowerCase()));
    filtered = filtered.filter((p) => fabricSet.has(p.fabric.toLowerCase()));
  }

  if (inStockOnly) {
    filtered = filtered.filter((p) => p.sizes.some((s) => s.stock > 0));
  }

  if (q && q.trim().length > 0) {
    const query = q.trim().toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.subCategory.toLowerCase().includes(query) ||
        p.tags.some((t) => t.toLowerCase().includes(query))
    );
  }

  switch (sort) {
    case "newest":
      filtered.sort((a, b) => Number(b.isNew) - Number(a.isNew));
      break;
    case "price_asc":
      filtered.sort((a, b) => a.price - b.price);
      break;
    case "price_desc":
      filtered.sort((a, b) => b.price - a.price);
      break;
    case "discount_desc":
      filtered.sort((a, b) => b.discountPercent - a.discountPercent);
      break;
    case "rating":
      filtered.sort((a, b) => b.rating - a.rating);
      break;
    case "featured":
    default:
      filtered.sort((a, b) => Number(b.isBestseller) - Number(a.isBestseller));
      break;
  }

  return filtered;
}

/**
 * Fetches products with optional filtering, sorting, search, and pagination.
 */
export async function getProducts(
  params: ProductQueryParams = {}
): Promise<PaginatedProductsResult> {
  await simulateLatency();

  const filtered = applyProductFilters(products, params);
  const safeLimit = Math.max(1, params.limit ?? 12);
  const safePage = Math.max(1, params.page ?? 1);
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const start = (safePage - 1) * safeLimit;
  const items = filtered.slice(start, start + safeLimit);

  return {
    items,
    total,
    page: safePage,
    limit: safeLimit,
    totalPages,
  };
}

/**
 * Returns available filter facets for a collection.
 */
export async function getProductFilterFacets(
  category?: string
): Promise<ProductFilterFacets> {
  await simulateLatency(100, 200);
  const base = applyProductFilters(products, { category });
  const source = base.length > 0 ? base : products;

  const sizeSet = new Set<SizeCode>();
  const colorMap = new Map<string, ProductColor>();
  const fitSet = new Set<string>();
  const fabricSet = new Set<string>();
  let minPrice = Infinity;
  let maxPrice = 0;

  for (const p of source) {
    for (const s of p.sizes) {
      sizeSet.add(s.size);
    }
    for (const c of p.colors) {
      colorMap.set(c.name, c);
    }
    fitSet.add(p.fit);
    fabricSet.add(p.fabric);
    minPrice = Math.min(minPrice, p.price);
    maxPrice = Math.max(maxPrice, p.price);
  }

  return {
    sizes: Array.from(sizeSet),
    colors: Array.from(colorMap.values()),
    fits: Array.from(fitSet).sort(),
    fabrics: Array.from(fabricSet).sort(),
    minPrice: Number.isFinite(minPrice) ? minPrice : 499,
    maxPrice: maxPrice > 0 ? maxPrice : 3999,
  };
}

/**
 * Fetches a single product by its URL slug.
 */
export async function getProductBySlug(slug: string): Promise<Product | null> {
  await simulateLatency();
  return products.find((p) => p.slug === slug) ?? null;
}

/**
 * Fetches a single product by its ID.
 */
export async function getProductById(id: string): Promise<Product | null> {
  await simulateLatency();
  return products.find((p) => p.id === id) ?? null;
}

/**
 * Fetches related products in the same category, excluding the current product.
 */
export async function getRelatedProducts(
  productId: string,
  limit = 4
): Promise<Product[]> {
  await simulateLatency();
  const current = products.find((p) => p.id === productId);
  if (!current) {
    return [];
  }
  return products
    .filter((p) => p.category === current.category && p.id !== productId)
    .slice(0, limit);
}
