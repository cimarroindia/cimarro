"use client";

import * as React from "react";
import { ChevronDown, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: readonly SelectOption[];
  error?: string;
  isLoading?: boolean;
}

/**
 * Accessible native select control styled for minimal editorial UI.
 */
export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      className,
      label,
      options,
      error,
      isLoading = false,
      disabled,
      id,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const selectId = id ?? generatedId;

    return (
      <div className="flex w-full flex-col gap-1.5">
        {label && (
          <label
            htmlFor={selectId}
            className="text-xs font-semibold uppercase tracking-wider text-gray-900"
          >
            {label}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            disabled={Boolean(disabled || isLoading)}
            aria-invalid={Boolean(error) || undefined}
            className={cn(
              "min-h-12 w-full appearance-none rounded-[2px] border bg-white px-3.5 pr-10 text-sm text-black transition-colors cursor-pointer",
              "hover:border-gray-600 focus:border-black",
              "disabled:bg-gray-100 disabled:text-gray-600 disabled:cursor-not-allowed",
              error ? "border-price-red" : "border-gray-300",
              className
            )}
            {...props}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </option>
            ))}
          </select>
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-700">
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-4 w-4" aria-hidden="true" />
            )}
          </span>
        </div>
        {error && (
          <p className="text-xs font-medium text-price-red">{error}</p>
        )}
      </div>
    );
  }
);

Select.displayName = "Select";
