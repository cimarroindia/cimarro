import type { MetadataRoute } from "next";
import { getCategories } from "@/lib/api/categories";
import { getProducts } from "@/lib/api/products";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://cimarro.in";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, productResult] = await Promise.all([
    getCategories(),
    getProducts({ limit: 500 }),
  ]);

  const staticRoutes = [
    "",
    "/menu",
    "/new",
    "/stores",
    "/about",
    "/contact",
    "/faq",
    "/shipping",
    "/returns",
    "/privacy",
    "/terms",
    "/size-guide",
  ].map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date(),
  }));

  const collectionRoutes = categories.map((cat) => ({
    url: `${BASE_URL}/collections/${cat.slug}`,
    lastModified: new Date(),
  }));

  const productRoutes = productResult.items.map((prod) => ({
    url: `${BASE_URL}/product/${prod.slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...collectionRoutes, ...productRoutes];
}
