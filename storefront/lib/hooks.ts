"use client";

import * as React from "react";

const emptySubscribe = () => () => {};

/**
 * SSR-safe hydration hook returning true on the client and false on the server.
 */
export function useIsMounted(): boolean {
  return React.useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}
