"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
}

/**
 * Keyboard-accessible checkbox with 48px touch target row.
 */
export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, checked, disabled, id, ...props }, ref) => {
    const generatedId = React.useId();
    const checkboxId = id ?? generatedId;

    return (
      <label
        htmlFor={checkboxId}
        className={cn(
          "inline-flex min-h-12 items-center gap-3 select-none cursor-pointer",
          disabled && "opacity-50 cursor-not-allowed",
          className
        )}
      >
        <span className="relative flex h-5 w-5 shrink-0 items-center justify-center">
          <input
            ref={ref}
            id={checkboxId}
            type="checkbox"
            checked={checked}
            disabled={disabled}
            className="peer sr-only"
            {...props}
          />
          <span
            aria-hidden="true"
            className={cn(
              "flex h-5 w-5 items-center justify-center rounded-[2px] border border-gray-400 bg-white transition-colors",
              "peer-hover:border-black peer-focus-visible:outline-2 peer-focus-visible:outline-accent peer-focus-visible:outline-offset-2",
              "peer-checked:border-black peer-checked:bg-black"
            )}
          >
            <Check
              className={cn(
                "h-3.5 w-3.5 text-white transition-opacity",
                checked ? "opacity-100" : "opacity-0"
              )}
              strokeWidth={3}
            />
          </span>
        </span>
        <span className="text-sm text-black">{label}</span>
      </label>
    );
  }
);

Checkbox.displayName = "Checkbox";
