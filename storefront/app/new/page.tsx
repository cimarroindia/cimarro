import * as React from "react";

export const dynamic = "force-dynamic";
import { collectionConfig } from "@/config/collections";
import { getProductFilterFacets, getProducts } from "@/lib/api/products";
import { SkeletonCard } from "@/components/ui/skeleton";
import { CollectionClient } from "@/components/product/CollectionClient";

export default async function NewArrivalsPage() {
  const slug = "new-arrivals";
  const [facets, initialResult] = await Promise.all([
    getProductFilterFacets(slug),
    getProducts({ category: slug, limit: 12 }),
  ]);

  const meta = collectionConfig.specialCollections[slug];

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
        title={meta.title}
        description={meta.description}
        facets={facets}
        initialProducts={initialResult.items}
        initialTotal={initialResult.total}
        initialTotalPages={initialResult.totalPages}
      />
    </React.Suspense>
  );
}
