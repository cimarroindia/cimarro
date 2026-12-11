"use client";

import * as React from "react";
import { ArrowUp } from "lucide-react";
import { shellConfig } from "@/config/shell";
import { useLiquidGlass } from "@/lib/hooks";

/**
 * Square accent button that appears after scrolling 600px and smoothly scrolls to top.
 */
export function BackToTop() {
  const [visible, setVisible] = React.useState(false);
  const btnRef = React.useRef<HTMLButtonElement>(null);

  useLiquidGlass(btnRef, { scale: -112, chroma: 6, enabled: visible });

  React.useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > 600);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) {
    return null;
  }

  return (
    <button
      ref={btnRef}
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label={shellConfig.backToTopLabel}
      className="liquid-glass fixed bottom-[calc(80px+env(safe-area-inset-bottom))] right-3 z-30 inline-flex h-12 w-12 items-center justify-center rounded-full border border-accent/60 text-accent transition-opacity hover:brightness-95 cursor-pointer lg:bottom-24 lg:right-5"
    >
      <ArrowUp className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}
