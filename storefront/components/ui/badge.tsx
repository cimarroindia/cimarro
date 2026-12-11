import * as React from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant = "new" | "promo" | "bestseller" | "neutral";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const badgeVariants: Record<BadgeVariant, string> = {
  new: "bg-black text-white border border-black",
  promo: "bg-peach text-black border border-accent/30",
  bestseller: "bg-gray-100 text-gray-900 border border-gray-300",
  neutral: "bg-white text-gray-800 border border-gray-300",
};

/**
 * Compact editorial status badge (NEW, FLAT 50% OFF, Bestseller).
 */
export function Badge({
  variant = "neutral",
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-[2px] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider leading-4",
        badgeVariants[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
