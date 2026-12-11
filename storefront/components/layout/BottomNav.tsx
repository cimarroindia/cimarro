"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  Clapperboard,
  Grid2x2,
  Home,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { mobileBottomNavTabs, type BottomNavTabConfig } from "@/config/nav";
import { triggerHaptic } from "@/lib/haptics";
import { useIsMounted, useLiquidGlass } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/store/cart";
import { useUiStore } from "@/store/ui";

const tabIcons: Record<BottomNavTabConfig["id"], React.ElementType> = {
  home: Home,
  menu: Grid2x2,
  new: Sparkles,
  bag: ShoppingBag,
  stores: Clapperboard,
};

/**
 * Floating frosted-glass mobile bottom navigation: 4-tab main pill + detached Stores pill.
 */
export function BottomNav() {
  const pathname = usePathname();
  const itemCount = useCartStore((s) => s.getItemCount());
  const bagBumpCount = useUiStore((s) => s.bagBumpCount);
  const mounted = useIsMounted();
  const mainPillRef = React.useRef<HTMLDivElement>(null);
  const reelsPillRef = React.useRef<HTMLDivElement>(null);
  const desktopReelsRef = React.useRef<HTMLAnchorElement>(null);

  useLiquidGlass(mainPillRef, { scale: -112, chroma: 6, blur: 2, saturate: 1.8 });
  useLiquidGlass(reelsPillRef, { scale: -112, chroma: 6, blur: 2, saturate: 1.8 });
  useLiquidGlass(desktopReelsRef, { scale: -112, chroma: 6, blur: 2, saturate: 1.8 });

  const isTabActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  if (pathname.startsWith("/product/")) {
    return null;
  }

  const mainTabs = mobileBottomNavTabs.filter((t) => t.id !== "stores");
  const storesTab = mobileBottomNavTabs.find((t) => t.id === "stores");

  const renderTab = (tab: BottomNavTabConfig) => {
    const active = isTabActive(tab.href);
    const Icon = tabIcons[tab.id];

    return (
      <Link
        key={tab.id}
        href={tab.href}
        onClick={() => triggerHaptic("light")}
        aria-current={active ? "page" : undefined}
        className="relative flex min-h-12 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1 text-[10px] font-medium active:scale-90 transition-transform"
      >
        {active && (
          <motion.span
            layoutId="bottom-nav-active"
            initial={{ scale: 0.84 }}
            animate={{ scale: [1.08, 1] }}
            transition={{ type: "spring", stiffness: 520, damping: 24 }}
            className="absolute inset-0.5 rounded-full bg-peach/90"
            aria-hidden="true"
          />
        )}

        <motion.span
          key={`${tab.id}-${active ? "on" : "off"}`}
          initial={active ? { scale: 0.8 } : false}
          animate={active ? { scale: [1.22, 1] } : { scale: 1 }}
          transition={{ type: "spring", stiffness: 540, damping: 20 }}
          className="relative z-10 flex items-center justify-center"
        >
          <Icon
            className={cn(
              "h-[18px] w-[18px] transition-colors",
              active ? "text-accent" : "text-gray-800"
            )}
            strokeWidth={1.8}
            aria-hidden="true"
          />
          {tab.id === "bag" && mounted && itemCount > 0 && (
            <motion.span
              key={bagBumpCount}
              initial={{ scale: 0.7 }}
              animate={{ scale: [1.3, 1] }}
              transition={{ duration: 0.25 }}
              className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-black"
            >
              {itemCount > 99 ? "99+" : itemCount}
            </motion.span>
          )}
        </motion.span>

        <span
          className={cn(
            "relative z-10 leading-none",
            active ? "font-semibold text-accent" : "text-gray-800"
          )}
        >
          {tab.label}
        </span>
      </Link>
    );
  };

  return (
    <>
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed bottom-[calc(12px+env(safe-area-inset-bottom))] left-3 right-3 z-40 lg:hidden"
      >
        <div className="mx-auto flex max-w-md items-center gap-2.5">
          <div
            ref={mainPillRef}
            className="liquid-glass flex flex-1 items-center justify-between rounded-full px-1.5 py-1"
          >
            {mainTabs.map(renderTab)}
          </div>

          {storesTab && (
            <div
              ref={reelsPillRef}
              className="liquid-glass flex w-[68px] shrink-0 items-center justify-center rounded-full px-1 py-1"
            >
              {renderTab(storesTab)}
            </div>
          )}
        </div>
      </nav>

      {/* Desktop floating Stores button */}
      {storesTab && (
        <Link
          ref={desktopReelsRef}
          href={storesTab.href}
          className="liquid-glass hidden lg:flex fixed bottom-5 right-5 z-40 h-16 w-16 flex-col items-center justify-center gap-1 rounded-2xl text-[11px] font-medium text-gray-900 hover:border-black transition-colors"
        >
          <Clapperboard className="h-5 w-5 text-black" strokeWidth={1.6} aria-hidden="true" />
          <span>{storesTab.label}</span>
        </Link>
      )}
    </>
  );
}
