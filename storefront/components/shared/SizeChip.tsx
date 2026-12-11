"use client";

import { cn } from "@/lib/utils";

export interface SizeChipProps {
  label: string;
  selected?: boolean;
  outOfStock?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
  className?: string;
}

/**
 * Product size selector chip with selected, available, and out-of-stock (diagonal strike) states.
 */
export function SizeChip({
  label,
  selected = false,
  outOfStock = false,
  disabled = false,
  onSelect,
  className,
}: SizeChipProps) {
  const isDisabled = Boolean(disabled || outOfStock);

  return (
    <button
      type="button"
      disabled={isDisabled}
      aria-pressed={selected}
      aria-label={outOfStock ? `${label} out of stock` : label}
      onClick={onSelect}
      className={cn(
        "relative inline-flex min-h-12 min-w-12 items-center justify-center overflow-hidden rounded-[2px] border px-3 text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer select-none",
        selected
          ? "border-black bg-black text-white"
          : "border-gray-300 bg-white text-black hover:border-black",
        outOfStock &&
          "border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed hover:border-gray-200",
        disabled && !outOfStock && "opacity-45 cursor-not-allowed",
        className
      )}
    >
      <span className="relative z-10">{label}</span>
      {outOfStock && (
        <svg
          aria-hidden="true"
          viewBox="0 0 48 48"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <line
            x1="0"
            y1="48"
            x2="48"
            y2="0"
            stroke="#A1A1AA"
            strokeWidth="1.25"
          />
        </svg>
      )}
    </button>
  );
}
