"use client";

import * as React from "react";
import Link from "next/link";
import { homeConfig } from "@/config/home";
import type { Product } from "@/types";
import { ProductCard } from "@/components/product/ProductCard";
import { QuickAddSheet } from "@/components/product/QuickAddSheet";
import { SectionHeader } from "@/components/shared/SectionHeader";

export interface NewArrivalsCarouselProps {
  products: readonly Product[];
}

/**
 * Horizontal snap-scroll product carousel for New Arrivals.
 */
export function NewArrivalsCarousel({ products }: NewArrivalsCarouselProps) {
  const [quickAddProduct, setQuickAddProduct] = React.useState<Product | null>(
    null
  );

  if (products.length === 0) {
    return null;
  }

  return (
    <section className="border-t border-gray-200 py-10 md:py-14">
      <div className="container flex flex-col gap-6">
        <div className="flex items-end justify-between gap-4">
          <SectionHeader
            eyebrow={homeConfig.newArrivalsSection.eyebrow}
            title={homeConfig.newArrivalsSection.title}
          />
          <Link
            href={homeConfig.newArrivalsSection.viewAllHref}
            className="inline-flex min-h-12 items-center border-b border-black text-xs font-semibold uppercase tracking-wider text-black hover:border-accent hover:text-accent"
          >
            {homeConfig.newArrivalsSection.viewAllLabel}
          </Link>
        </div>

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
