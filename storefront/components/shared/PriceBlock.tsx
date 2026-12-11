import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { DiscountChip } from "./DiscountChip";

export interface PriceBlockProps {
  price: number;
  mrp?: number;
  discountLabel?: string;
  className?: string;
}

/**
 * Displays selling price in price-red, optional strikethrough MRP, and discount chip.
 */
export function PriceBlock({
  price,
  mrp,
  discountLabel,
  className,
}: PriceBlockProps) {
  const hasDiscount = typeof mrp === "number" && mrp > price;

  return (
    <div className={cn("flex flex-wrap items-baseline gap-2", className)}>
      <span className="text-base font-bold text-price-red">
        {formatINR(price)}
      </span>
      {hasDiscount && (
        <span className="text-xs text-gray-600 line-through">
          {formatINR(mrp)}
        </span>
      )}
      {hasDiscount && discountLabel && <DiscountChip label={discountLabel} />}
    </div>
  );
}
