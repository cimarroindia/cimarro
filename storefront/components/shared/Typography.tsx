import * as React from "react";
import { cn } from "@/lib/utils";

export type TypographyVariant =
  | "display"
  | "h1"
  | "h2"
  | "h3"
  | "body"
  | "small"
  | "caption";

export interface TypographyProps extends React.HTMLAttributes<HTMLElement> {
  variant?: TypographyVariant;
  as?: React.ElementType;
}

const variantClasses: Record<TypographyVariant, string> = {
  display: "text-4xl md:text-[44px] font-bold tracking-tight leading-[1.1] text-black",
  h1: "text-[28px] md:text-[32px] font-bold tracking-tight leading-[1.15] text-black",
  h2: "text-[22px] md:text-2xl font-bold tracking-tight leading-[1.2] text-black",
  h3: "text-lg font-semibold tracking-tight leading-[1.3] text-black",
  body: "text-[15px] font-normal leading-relaxed text-gray-900",
  small: "text-[13px] font-normal leading-normal text-gray-600",
  caption: "text-[11px] font-medium uppercase tracking-[0.12em] leading-4 text-gray-600",
};

const defaultElement: Record<TypographyVariant, React.ElementType> = {
  display: "h1",
  h1: "h1",
  h2: "h2",
  h3: "h3",
  body: "p",
  small: "p",
  caption: "span",
};

/**
 * Editorial typography component mapped to the Cimarro type scale.
 */
export function Typography({
  variant = "body",
  as,
  className,
  children,
  ...props
}: TypographyProps) {
  const Component = as ?? defaultElement[variant];

  return (
    <Component className={cn(variantClasses[variant], className)} {...props}>
      {children}
    </Component>
  );
}
