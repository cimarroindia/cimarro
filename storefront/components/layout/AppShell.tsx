"use client";

import * as React from "react";
import { MotionConfig } from "framer-motion";
import { AuthSync } from "@/components/shared/AuthSync";
import { SearchOverlay } from "@/components/shared/SearchOverlay";
import { ToastProvider } from "@/components/shared/ToastProvider";
import { BackToTop } from "./BackToTop";
import { BottomNav } from "./BottomNav";
import { CookieBanner } from "./CookieBanner";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { OfflineToast } from "./OfflineToast";
import { RouteProgressBar } from "./RouteProgressBar";
import { SideDrawer } from "./SideDrawer";

/**
 * Global application shell wrapping all storefront routes with MotionConfig, skip link, and offline detection.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <AuthSync />
        <OfflineToast />
        <RouteProgressBar />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[2px] focus:bg-black focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-white"
        >
          Skip to main content
        </a>
        <div className="flex min-h-screen flex-col overflow-x-clip bg-white text-black">
          <Header />
          <SideDrawer />
          <SearchOverlay />
          <div id="main-content" className="flex-1">
            {children}
          </div>
          <div className="pb-[calc(76px+env(safe-area-inset-bottom))] lg:pb-0">
            <Footer />
          </div>
          <BottomNav />
          <CookieBanner />
          <BackToTop />
        </div>
      </ToastProvider>
    </MotionConfig>
  );
}
