"use client";

import { cn } from "@/lib/utils";

export interface ColorSwatchProps {
  name: string;
  hex: string;
  selected?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
  className?: string;
}

/**
 * Color swatch selector button with 48px touch target and crisp active ring.
 */
export function ColorSwatch({
  name,
  hex,
  selected = false,
  disabled = false,
  onSelect,
  className,
}: ColorSwatchProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={name}
      aria-pressed={selected}
      title={name}
      onClick={onSelect}
      className={cn(
        "inline-flex min-h-12 min-w-12 items-center justify-center rounded-[2px] border p-1 transition-colors cursor-pointer",
        selected ? "border-black" : "border-transparent hover:border-gray-300",
        disabled && "opacity-45 cursor-not-allowed",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="h-7 w-7 rounded-[2px] border border-gray-300"
        style={{ backgroundColor: hex }}
      />
    </button>
  );
}
