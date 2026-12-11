"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type IconButtonVariant = "outline" | "ghost" | "solid";

export interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: IconButtonVariant;
  isLoading?: boolean;
  "aria-label": string;
}

const iconVariantClasses: Record<IconButtonVariant, string> = {
  outline:
    "bg-white text-black border border-gray-300 hover:border-black hover:bg-gray-50 active:bg-gray-100",
  ghost:
    "bg-transparent text-black border border-transparent hover:bg-gray-100 active:bg-gray-200",
  solid:
    "bg-black text-white border border-black hover:bg-gray-800 active:bg-gray-900",
};

/**
 * Square 48x48 minimum tap-target icon button with accessible label.
 */
export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      className,
      variant = "outline",
      isLoading = false,
      disabled,
      children,
      type = "button",
      ...props
    },
    ref
  ) => {
    const isDisabled = Boolean(disabled || isLoading);

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={isLoading || undefined}
        className={cn(
          "inline-flex min-h-12 min-w-12 items-center justify-center rounded-[2px] transition-colors cursor-pointer",
          "disabled:opacity-45 disabled:cursor-not-allowed disabled:pointer-events-none",
          iconVariantClasses[variant],
          className
        )}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          children
        )}
      </button>
    );
  }
);

IconButton.displayName = "IconButton";
