"use client";

import * as React from "react";
import { useToast } from "@/components/shared/ToastProvider";

/**
 * Listens to browser online/offline events and surfaces accessible toast notifications.
 */
export function OfflineToast() {
  const { showToast } = useToast();

  React.useEffect(() => {
    const handleOffline = () => {
      showToast(
        "You appear to be offline. Browsing cached pages only.",
        "error"
      );
    };
    const handleOnline = () => {
      showToast("Back online.", "success");
    };

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);

    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, [showToast]);

  return null;
}
