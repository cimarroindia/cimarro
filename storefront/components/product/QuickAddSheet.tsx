"use client";

import * as React from "react";
import Image from "next/image";
import { homeConfig } from "@/config/home";
import { formatDiscount } from "@/lib/format";
import { triggerHaptic } from "@/lib/haptics";
import { useCartStore } from "@/store/cart";
import { useUiStore } from "@/store/ui";
import type { Product, SizeCode } from "@/types";
import { Button } from "@/components/ui/button";
import { BottomSheet } from "@/components/shared/BottomSheet";
import { PriceBlock } from "@/components/shared/PriceBlock";
import { SizeChip } from "@/components/shared/SizeChip";
import { useToast } from "@/components/shared/ToastProvider";

export interface QuickAddSheetProps {
  product: Product | null;
  onClose: () => void;
}

function QuickAddBody({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const addItem = useCartStore((s) => s.addItem);
  const triggerBagBump = useUiStore((s) => s.triggerBagBump);
  const { showToast } = useToast();
  const [selectedSize, setSelectedSize] = React.useState<SizeCode | null>(null);

  const handleAddToBag = () => {
    if (!selectedSize) {
      return;
    }

    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      mrp: product.mrp,
      image: product.images[0],
      size: selectedSize,
      color: product.colors[0]?.name ?? "Default",
      quantity: 1,
    });

    triggerHaptic("success");
    triggerBagBump();
    showToast(homeConfig.quickAdd.addedToast, "success");
    onClose();
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3 border-b border-gray-200 pb-4">
        <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-[2px] border border-gray-200 bg-gray-100">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="64px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-black">
            {product.name}
          </p>
          <PriceBlock
            price={product.price}
            mrp={product.mrp}
            discountLabel={formatDiscount(product.discountPercent)}
            className="mt-1"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {product.sizes.map((s) => (
          <SizeChip
            key={s.size}
            label={s.size}
            selected={selectedSize === s.size}
            outOfStock={s.stock <= 0}
            onSelect={() => setSelectedSize(s.size)}
          />
        ))}
      </div>

      <Button
        variant="primary"
        className="w-full"
        disabled={!selectedSize}
        onClick={handleAddToBag}
      >
        {homeConfig.quickAdd.addToBagLabel}
      </Button>
    </div>
  );
}

/**
 * Bottom sheet for quick size selection and adding a product to the bag.
 */
export function QuickAddSheet({ product, onClose }: QuickAddSheetProps) {
  return (
    <BottomSheet
      open={Boolean(product)}
      onClose={onClose}
      title={homeConfig.quickAdd.sheetTitle}
    >
      {product && (
        <QuickAddBody key={product.id} product={product} onClose={onClose} />
      )}
    </BottomSheet>
  );
}
