import type { MetadataRoute } from "next";
import categoriesData from "@/data/categories.json";
import productsData from "@/data/products.json";
import type { Category, Product } from "@/types";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://cimarro.in";

export default function sitemap(): MetadataRoute.Sitemap {
  const categories = categoriesData as Category[];
  const products = productsData as Product[];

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

  const productRoutes = products.map((prod) => ({
    url: `${BASE_URL}/product/${prod.slug}`,
    lastModified: new Date(),
  }));

  return [...staticRoutes, ...collectionRoutes, ...productRoutes];
}
