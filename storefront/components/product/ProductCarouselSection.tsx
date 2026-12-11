"use client";

import * as React from "react";
import type { Product } from "@/types";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { ProductCard } from "./ProductCard";
import { QuickAddSheet } from "./QuickAddSheet";

export interface ProductCarouselSectionProps {
  eyebrow: string;
  title: string;
  products: readonly Product[];
}

/**
 * Reusable horizontal snap-scroll product carousel with QuickAddSheet.
 */
export function ProductCarouselSection({
  eyebrow,
  title,
  products,
}: ProductCarouselSectionProps) {
  const [quickAddProduct, setQuickAddProduct] = React.useState<Product | null>(
    null
  );

  if (products.length === 0) {
    return null;
  }

  return (
    <section className="border-t border-gray-200 py-8">
      <div className="flex flex-col gap-5">
        <SectionHeader eyebrow={eyebrow} title={title} />
        <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 md:mx-0 md:gap-5 md:px-0">
          {products.map((product) => (
            <div
              key={product.id}
              className="w-[46vw] shrink-0 snap-start sm:w-[30vw] lg:w-[23%]"
            >
              <ProductCard
                product={product}
                onQuickAdd={setQuickAddProduct}
              />
            </div>
          ))}
        </div>
      </div>

      <QuickAddSheet
        product={quickAddProduct}
        onClose={() => setQuickAddProduct(null)}
      />
    </section>
  );
}
