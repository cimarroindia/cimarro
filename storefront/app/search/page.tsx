import * as React from "react";
import { SkeletonCard } from "@/components/ui/skeleton";
import { SearchResultsClient } from "@/components/product/SearchResultsClient";

export default function SearchPage() {
  return (
    <React.Suspense
      fallback={
        <main className="container py-8">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {Array.from({ length: 4 }).map((_, idx) => (
              <SkeletonCard key={idx} />
            ))}
          </div>
        </main>
      }
    >
      <SearchResultsClient />
    </React.Suspense>
  );
}
