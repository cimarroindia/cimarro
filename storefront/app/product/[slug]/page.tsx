import type { Metadata } from "next";

export const dynamic = "force-dynamic";
import { notFound } from "next/navigation";
import { siteConfig } from "@/config/site";
import {
  getProductBySlug,
  getProducts,
  getRelatedProducts,
} from "@/lib/api/products";
import { ProductDetailClient } from "@/components/product/ProductDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return {
      title: `${siteConfig.brandName}`,
    };
  }

  return {
    title: `${product.name} — ${siteConfig.brandName}`,
    description: product.description,
    openGraph: {
      title: `${product.name} | ${siteConfig.brandName}`,
      description: product.description,
      images: product.images.map((url) => ({ url })),
      type: "website",
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const [relatedProducts, completeLookResult] = await Promise.all([
    getRelatedProducts(product.id, 6),
    getProducts({
      category: product.category === "trousers" ? "shirts" : "trousers",
      limit: 6,
    }),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    image: product.images,
    description: product.description,
    brand: {
      "@type": "Brand",
      name: siteConfig.brandName,
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.price,
      availability: product.sizes.some((s) => s.stock > 0)
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient
        product={product}
        completeLookProducts={completeLookResult.items}
        relatedProducts={relatedProducts}
      />
    </>
  );
}
