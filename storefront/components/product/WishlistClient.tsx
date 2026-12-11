"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, ShoppingBag } from "lucide-react";
import { wishlistConfig } from "@/config/bag";
import { getProductById } from "@/lib/api/products";
import { formatDiscount } from "@/lib/format";
import { useIsMounted } from "@/lib/hooks";
import { useWishlistStore } from "@/store/wishlist";
import type { Product } from "@/types";
import { Button } from "@/components/ui/button";
import { SkeletonCard } from "@/components/ui/skeleton";
import { QuickAddSheet } from "@/components/product/QuickAddSheet";
import { EmptyState } from "@/components/shared/EmptyState";
import { PriceBlock } from "@/components/shared/PriceBlock";
import { SectionHeader } from "@/components/shared/SectionHeader";

/**
 * Persistent 2-column Wishlist grid with remove heart, Move to Bag size sheet, and empty state.
 */
export function WishlistClient() {
  const router = useRouter();
  const productIds = useWishlistStore((s) => s.productIds);
  const toggleItem = useWishlistStore((s) => s.toggleItem);

  const mounted = useIsMounted();
  const [products, setProducts] = React.useState<Product[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [hasError, setHasError] = React.useState(false);
  const [quickAddProduct, setQuickAddProduct] = React.useState<Product | null>(
    null
  );

  const loadWishlistProducts = React.useCallback(async (ids: readonly string[]) => {
    if (ids.length === 0) {
      setProducts([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setHasError(false);
    try {
      const results = await Promise.all(ids.map((id) => getProductById(id)));
      setProducts(results.filter((p): p is Product => p !== null));
    } catch {
      setHasError(true);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (!mounted) {
      return;
    }
    const timer = window.setTimeout(() => {
      void loadWishlistProducts(productIds);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [mounted, productIds, loadWishlistProducts]);

  return (
    <main className="min-h-screen bg-white text-black py-8 md:py-12">
      <div className="container flex flex-col gap-6">
        <div className="flex items-end justify-between">
          <SectionHeader
            eyebrow={wishlistConfig.eyebrow}
            title={wishlistConfig.title}
          />
          {mounted && !isLoading && (
            <span className="text-xs font-semibold text-gray-600">
              {products.length} items
            </span>
          )}
        </div>

        {!mounted || isLoading ? (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 md:gap-5">
            {Array.from({ length: 4 }).map((_, idx) => (
              <SkeletonCard key={idx} />
            ))}
          </div>
        ) : hasError ? (
          <EmptyState
            icon={<Heart className="h-5 w-5" />}
            title={wishlistConfig.errorTitle}
            description={wishlistConfig.errorDescription}
            actionLabel={wishlistConfig.retryLabel}
            onAction={() => void loadWishlistProducts(productIds)}
          />
        ) : products.length === 0 ? (
          <EmptyState
            icon={<Heart className="h-5 w-5" />}
            title={wishlistConfig.emptyTitle}
            description={wishlistConfig.emptyDescription}
            actionLabel={wishlistConfig.startShoppingLabel}
            onAction={() => router.push("/collections/all")}
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 md:gap-5">
            {products.map((product) => (
              <article
                key={product.id}
                className="flex flex-col justify-between gap-2.5 border border-gray-200 p-2.5 rounded-[2px]"
              >
                <div className="flex flex-col gap-2">
                  <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[2px] bg-gray-100">
                    <Link
                      href={`/product/${product.slug}`}
                      className="block h-full w-full"
                    >
                      <Image
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        sizes="(max-width: 768px) 50vw, 25vw"
                        className="object-cover"
                      />
                    </Link>

                    <button
                      type="button"
                      onClick={() => toggleItem(product.id)}
                      aria-label={`${wishlistConfig.removeLabel}: ${product.name}`}
                      className="absolute right-1.5 top-1.5 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-price-red hover:bg-white cursor-pointer"
                    >
                      <Heart className="h-4 w-4 fill-price-red" aria-hidden="true" />
                    </button>
                  </div>

                  <Link
                    href={`/product/${product.slug}`}
                    className="truncate text-sm font-medium text-black hover:underline underline-offset-4"
                  >
                    {product.name}
                  </Link>

                  <PriceBlock
                    price={product.price}
                    mrp={product.mrp}
                    discountLabel={formatDiscount(product.discountPercent)}
                  />
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full mt-1"
                  onClick={() => setQuickAddProduct(product)}
                >
                  <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{wishlistConfig.moveToBagLabel}</span>
                </Button>
              </article>
            ))}
          </div>
        )}
      </div>

      <QuickAddSheet
        product={quickAddProduct}
        onClose={() => setQuickAddProduct(null)}
      />
    </main>
  );
}
