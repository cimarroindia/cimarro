"use client";

import * as React from "react";
import Link from "next/link";
import { pagesConfig } from "@/config/pages";
import { useIsMounted } from "@/lib/hooks";
import { Button } from "@/components/ui/button";

/**
 * Dismissible cookie/consent notice persisted in localStorage.
 */
export function CookieBanner() {
  const mounted = useIsMounted();
  const [dismissed, setDismissed] = React.useState(false);

  const alreadyAccepted = React.useMemo(() => {
    if (!mounted) {
      return true;
    }
    try {
      return Boolean(window.localStorage.getItem(pagesConfig.cookieBanner.storageKey));
    } catch {
      return false;
    }
  }, [mounted]);

  const handleAccept = () => {
    try {
      window.localStorage.setItem(pagesConfig.cookieBanner.storageKey, "1");
    } catch {
      // ignore storage errors
    }
    setDismissed(true);
  };

  if (!mounted || dismissed || alreadyAccepted) {
    return null;
  }

  return (
    <aside
      aria-label="Cookie consent"
      className="fixed bottom-[calc(84px+env(safe-area-inset-bottom))] left-3 right-3 z-30 mx-auto max-w-xl rounded-[2px] border border-gray-300 bg-white p-3.5 shadow-elevated lg:bottom-4 lg:left-6 lg:right-auto"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-gray-700">
          {pagesConfig.cookieBanner.message}{" "}
          <Link
            href="/privacy"
            className="font-semibold text-black underline underline-offset-4 hover:text-accent"
          >
            {pagesConfig.cookieBanner.privacyLabel}
          </Link>
        </p>
        <Button
          size="sm"
          variant="primary"
          onClick={handleAccept}
          className="shrink-0"
        >
          {pagesConfig.cookieBanner.acceptLabel}
        </Button>
      </div>
    </aside>
  );
}
