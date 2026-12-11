"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, Plus } from "lucide-react";
import { homeConfig } from "@/config/home";
import { formatDiscount, formatINR } from "@/lib/format";
import { triggerHaptic } from "@/lib/haptics";
import { useIsMounted } from "@/lib/hooks";
import { BLUR_DATA_URL } from "@/lib/image";
import { cn } from "@/lib/utils";
import { useWishlistStore } from "@/store/wishlist";
import type { Product } from "@/types";
import { DiscountChip } from "@/components/shared/DiscountChip";

export interface ProductCardProps {
  product: Product;
  onQuickAdd: (product: Product) => void;
  className?: string;
}

/**
 * Editorial 3:4 product card matching minimal reference layout:
 * clean top-right heart, truncated title, and price row with inline + quick-add.
 */
export function ProductCard({
  product,
  onQuickAdd,
  className,
}: ProductCardProps) {
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);
  const isWishlistedStore = useWishlistStore((s) =>
    s.productIds.includes(product.id)
  );
  const mounted = useIsMounted();

  const isWishlisted = mounted && isWishlistedStore;
  const hasDiscount = product.mrp > product.price;

  return (
    <article className={cn("group flex flex-col gap-2", className)}>
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-gray-100">
        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          <Image
            src={
              product.images[0] &&
              !product.images[0].includes("picsum.photos") &&
              !product.images[0].includes("images.unsplash.com")
                ? product.images[0]
                : "https://ybyikegimypgroipujjh.supabase.co/storage/v1/object/public/cimarro-media/catalog/shirts.jpg"
            }
            alt={product.name}
            fill
            placeholder="blur"
            blurDataURL={BLUR_DATA_URL}
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>

        {/* Top-Right Outline Heart */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic("light");
            toggleWishlist(product.id);
          }}
          aria-pressed={isWishlisted}
          aria-label={
            isWishlisted
              ? `${homeConfig.quickAdd.wishlistAriaRemove}: ${product.name}`
              : `${homeConfig.quickAdd.wishlistAriaAdd}: ${product.name}`
          }
          className="absolute right-1.5 top-1.5 inline-flex h-9 w-9 items-center justify-center text-black cursor-pointer"
        >
          <motion.span
            key={isWishlisted ? "liked" : "unliked"}
            initial={{ scale: 0.8 }}
            animate={{ scale: isWishlisted ? [1, 1.35, 1] : 1 }}
            transition={{ duration: 0.25 }}
            className="inline-flex"
          >
            <Heart
              className={cn(
                "h-4 w-4 transition-colors",
                isWishlisted ? "fill-price-red text-price-red" : "text-black"
              )}
              strokeWidth={1.6}
              aria-hidden="true"
            />
          </motion.span>
        </button>
      </div>

      <div className="flex flex-col gap-0.5 px-0.5">
        <Link
          href={`/product/${product.slug}`}
          className="truncate text-xs font-normal text-gray-900 hover:underline underline-offset-4"
        >
          {product.name}
        </Link>

        <div className="flex items-center justify-between gap-1">
          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className="text-xs font-semibold text-price-red">
              {formatINR(product.price)}
            </span>
            {hasDiscount && (
              <span className="text-[11px] text-gray-500 line-through">
                {formatINR(product.mrp)}
              </span>
            )}
            {hasDiscount && product.discountPercent > 0 && (
              <DiscountChip
                label={formatDiscount(product.discountPercent).toLowerCase()}
              />
            )}
          </div>

          <button
            type="button"
            onClick={() => {
            triggerHaptic("light");
            onQuickAdd(product);
          }}
            aria-label={`${homeConfig.quickAdd.quickAddAriaPrefix} ${product.name}`}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-black hover:text-accent cursor-pointer"
          >
            <Plus className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}
