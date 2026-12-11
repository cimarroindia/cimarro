import { cn } from "@/lib/utils";

export interface DiscountChipProps {
  label: string;
  className?: string;
}

/**
 * Neutral gray discount percentage chip (e.g. "50% off").
 */
export function DiscountChip({ label, className }: DiscountChipProps) {
  if (!label) {
    return null;
  }

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[2px] bg-gray-100 px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-gray-800",
        className
      )}
    >
      {label}
    </span>
  );
}
