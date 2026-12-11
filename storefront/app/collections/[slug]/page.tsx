import * as React from "react";

export const dynamic = "force-dynamic";
import { collectionConfig } from "@/config/collections";
import { getCategoryBySlug } from "@/lib/api/categories";
import { getProductFilterFacets, getProducts } from "@/lib/api/products";
import { SkeletonCard } from "@/components/ui/skeleton";
import { CollectionClient } from "@/components/product/CollectionClient";

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const [categoryMeta, facets, initialResult] = await Promise.all([
    getCategoryBySlug(slug),
    getProductFilterFacets(slug),
    getProducts({ category: slug, limit: 12 }),
  ]);

  const special = collectionConfig.specialCollections[slug];
  const title =
    categoryMeta?.name ?? special?.title ?? slug.replace(/-/g, " ");
  const description = categoryMeta?.description ?? special?.description;
  const bannerImage = categoryMeta?.image;

  return (
    <React.Suspense
      fallback={
        <main className="container py-8">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 md:gap-5">
            {Array.from({ length: 8 }).map((_, idx) => (
              <SkeletonCard key={idx} />
            ))}
          </div>
        </main>
      }
    >
      <CollectionClient
        slug={slug}
        title={title}
        description={description}
        bannerImage={bannerImage}
        facets={facets}
        initialProducts={initialResult.items}
        initialTotal={initialResult.total}
        initialTotalPages={initialResult.totalPages}
      />
    </React.Suspense>
  );
}
