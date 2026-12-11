"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "accent";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  loadingText?: string;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-black text-white border border-black hover:bg-gray-800 active:bg-gray-900",
  secondary:
    "bg-white text-black border border-gray-300 hover:border-black hover:bg-gray-50 active:bg-gray-100",
  ghost:
    "bg-transparent text-black border border-transparent hover:bg-gray-100 active:bg-gray-200",
  accent:
    "bg-accent text-black border border-accent hover:brightness-95 active:brightness-90",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "min-h-12 px-4 text-xs tracking-wider uppercase",
  md: "min-h-12 px-6 text-sm tracking-wide uppercase",
  lg: "min-h-13 px-8 text-sm tracking-wider uppercase",
};

/**
 * Primary interactive button with 48px minimum tap height and loading/disabled states.
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      loadingText,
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
          "inline-flex items-center justify-center gap-2 rounded-[2px] font-semibold transition-colors cursor-pointer select-none",
          "disabled:opacity-45 disabled:cursor-not-allowed disabled:pointer-events-none",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        <span>{isLoading && loadingText ? loadingText : children}</span>
      </button>
    );
  }
);

Button.displayName = "Button";
