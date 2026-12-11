"use client";

import * as React from "react";
import { ArrowUp } from "lucide-react";
import { shellConfig } from "@/config/shell";

/**
 * Square accent button that appears after scrolling 600px and smoothly scrolls to top.
 */
export function BackToTop() {
  const [visible, setVisible] = React.useState(false);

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
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label={shellConfig.backToTopLabel}
      className="fixed bottom-[calc(80px+env(safe-area-inset-bottom))] right-3 z-30 inline-flex h-12 w-12 items-center justify-center rounded-[2px] border border-accent bg-accent text-black shadow-elevated transition-opacity hover:brightness-95 cursor-pointer lg:bottom-24 lg:right-5"
    >
      <ArrowUp className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}
