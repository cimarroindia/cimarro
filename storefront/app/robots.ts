import type { MetadataRoute } from "next";

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://cimarro.in";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/checkout", "/account", "/orders", "/bag", "/wishlist", "/login"],
    },
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
