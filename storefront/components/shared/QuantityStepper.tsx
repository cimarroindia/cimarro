"use client";

import { Loader2, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface QuantityStepperProps {
  value: number;
  min?: number;
  max?: number;
  onChange: (next: number) => void;
  disabled?: boolean;
  isLoading?: boolean;
  decreaseLabel?: string;
  increaseLabel?: string;
  className?: string;
}

/**
 * Accessible quantity stepper with 48px tap targets and loading/disabled states.
 */
export function QuantityStepper({
  value,
  min = 1,
  max = 10,
  onChange,
  disabled = false,
  isLoading = false,
  decreaseLabel = "Decrease quantity",
  increaseLabel = "Increase quantity",
  className,
}: QuantityStepperProps) {
  const canDecrease = !disabled && !isLoading && value > min;
  const canIncrease = !disabled && !isLoading && value < max;

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-[2px] border border-gray-300 bg-white",
        disabled && "opacity-50",
        className
      )}
    >
      <button
        type="button"
        disabled={!canDecrease}
        onClick={() => onChange(Math.max(min, value - 1))}
        aria-label={decreaseLabel}
        className="inline-flex min-h-12 min-w-12 items-center justify-center text-black hover:bg-gray-100 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
      >
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>

      <span
        aria-live="polite"
        className="inline-flex min-w-10 items-center justify-center px-2 text-sm font-semibold text-black tabular-nums"
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          value
        )}
      </span>

      <button
        type="button"
        disabled={!canIncrease}
        onClick={() => onChange(Math.min(max, value + 1))}
        aria-label={increaseLabel}
        className="inline-flex min-h-12 min-w-12 items-center justify-center text-black hover:bg-gray-100 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
