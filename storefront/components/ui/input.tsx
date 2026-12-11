"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  isLoading?: boolean;
}

/**
 * Accessible text input with label, helper/error message, and 48px min height.
 */
export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      label,
      helperText,
      error,
      isLoading = false,
      disabled,
      id,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    const messageId = `${inputId}-msg`;

    return (
      <div className="flex w-full flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-semibold uppercase tracking-wider text-gray-900"
          >
            {label}
          </label>
        )}
        <div className="relative flex items-center">
          <input
            ref={ref}
            id={inputId}
            disabled={Boolean(disabled || isLoading)}
            aria-invalid={Boolean(error) || undefined}
            aria-describedby={error || helperText ? messageId : undefined}
            className={cn(
              "min-h-12 w-full rounded-[2px] border bg-white px-3.5 text-sm text-black placeholder:text-gray-600 transition-colors",
              "hover:border-gray-600 focus:border-black",
              "disabled:bg-gray-100 disabled:text-gray-600 disabled:cursor-not-allowed",
              error ? "border-price-red" : "border-gray-300",
              isLoading && "pr-10",
              className
            )}
            {...props}
          />
          {isLoading && (
            <Loader2
              className="pointer-events-none absolute right-3 h-4 w-4 animate-spin text-gray-600"
              aria-hidden="true"
            />
          )}
        </div>
        {(error || helperText) && (
          <p
            id={messageId}
            className={cn(
              "text-xs",
              error ? "text-price-red font-medium" : "text-gray-600"
            )}
          >
            {error ?? helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
