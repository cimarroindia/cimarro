"use client";

import * as React from "react";
import Link from "next/link";
import { Heart, Menu, Search, ShoppingBag, User } from "lucide-react";
import { shellConfig } from "@/config/shell";
import { siteConfig } from "@/config/site";
import { triggerHaptic } from "@/lib/haptics";
import { useIsMounted, useLiquidGlass } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { useUiStore } from "@/store/ui";

/**
 * Minimalist sticky header across mobile & desktop:
 * Hamburger (left), centered CIMARRO wordmark, and Search / Bag / Wishlist / Account icons (right).
 */
export function Header() {
  const setMobileMenuOpen = useUiStore((s) => s.setMobileMenuOpen);
  const setSearchOpen = useUiStore((s) => s.setSearchOpen);
  const isHidden = useUiStore((s) => s.isHeaderHidden);
  const setHeaderHidden = useUiStore((s) => s.setHeaderHidden);
  const itemCount = useCartStore((s) => s.getItemCount());

  const mounted = useIsMounted();
  const [hasBorder, setHasBorder] = React.useState(false);
  const lastScrollY = React.useRef(0);
  const headerRef = React.useRef<HTMLElement>(null);

  useLiquidGlass(headerRef, { scale: -60, chroma: 4 });

  React.useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      setHasBorder(currentY > 8);

      const delta = currentY - lastScrollY.current;
      if (currentY > 80 && delta > 6) {
        setHeaderHidden(true);
      } else if (delta < -6 || currentY <= 80) {
        setHeaderHidden(false);
      }
      lastScrollY.current = currentY;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [setHeaderHidden]);

  return (
    <header
      ref={headerRef}
      className={cn(
        "liquid-glass sticky top-0 z-40 w-full transition-transform duration-200",
        hasBorder ? "border-b border-gray-200/80" : "border-b border-transparent",
        isHidden ? "-translate-y-full" : "translate-y-0"
      )}
    >
      <div className="container relative flex h-16 items-center justify-between gap-4">
        {/* Left: Hamburger */}
        <button
          type="button"
          onClick={() => {
            triggerHaptic("light");
            setMobileMenuOpen(true);
          }}
          aria-label={shellConfig.header.openMenuLabel}
          className="-ml-2 inline-flex min-h-12 min-w-12 items-center justify-center rounded-[2px] text-black hover:bg-gray-100 cursor-pointer"
        >
          <Menu className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
        </button>

        {/* Center: Dead-Centered Wordmark Logo */}
        <Link
          href="/"
          className="absolute left-1/2 -translate-x-1/2 text-lg font-bold uppercase tracking-[0.28em] text-black"
        >
          {siteConfig.brandName}
        </Link>

        {/* Right: Clean Icon Row */}
        <div className="flex items-center gap-0.5 lg:gap-1">
          <button
            type="button"
            onClick={() => {
              triggerHaptic("light");
              setSearchOpen(true);
            }}
            aria-label={shellConfig.header.searchLabel}
            className="inline-flex min-h-12 min-w-10 items-center justify-center rounded-[2px] text-black hover:bg-gray-100 cursor-pointer lg:min-w-11"
          >
            <Search className="h-[19px] w-[19px]" strokeWidth={1.6} aria-hidden="true" />
          </button>

          <Link
            href="/bag"
            aria-label={shellConfig.header.bagLabel}
            className="relative hidden lg:inline-flex min-h-12 min-w-11 items-center justify-center rounded-[2px] text-black hover:bg-gray-100"
          >
            <ShoppingBag className="h-[19px] w-[19px]" strokeWidth={1.6} aria-hidden="true" />
            {mounted && itemCount > 0 && (
              <span className="absolute right-1.5 top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-black">
                {itemCount > 99 ? "99+" : itemCount}
              </span>
            )}
          </Link>

          <Link
            href="/wishlist"
            aria-label={shellConfig.header.wishlistLabel}
            className="hidden lg:inline-flex min-h-12 min-w-11 items-center justify-center rounded-[2px] text-black hover:bg-gray-100"
          >
            <Heart className="h-[19px] w-[19px]" strokeWidth={1.6} aria-hidden="true" />
          </Link>

          <Link
            href="/account"
            aria-label={shellConfig.header.accountLabel}
            className="-mr-2 lg:mr-0 inline-flex min-h-12 min-w-10 items-center justify-center rounded-[2px] text-black hover:bg-gray-100 lg:min-w-11"
          >
            <User className="h-[19px] w-[19px]" strokeWidth={1.6} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </header>
  );
}
