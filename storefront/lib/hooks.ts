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

export interface LiquidGlassOptions {
  scale?: number;
  chroma?: number;
  border?: number;
  mapBlur?: number;
  blur?: number;
  saturate?: number;
  radius?: number | null;
  fallbackBlur?: number;
  enabled?: boolean;
}

interface LiquidGlassInstance {
  supported: boolean;
  refresh: () => void;
  destroy: () => void;
}

declare global {
  interface Window {
    liquidGlass?: (
      el: HTMLElement,
      options?: Omit<LiquidGlassOptions, "enabled">
    ) => LiquidGlassInstance;
  }
}

const MAX_LIQUID_GLASS_SIDE = 800;

/**
 * Applies Apple-style liquid glass refraction to a DOM element via liquid-glass.js.
 * Skips elements larger than 800px on either side and respects prefers-reduced-transparency.
 */
export function useLiquidGlass<T extends HTMLElement>(
  ref: React.RefObject<T | null>,
  options: LiquidGlassOptions = {}
): void {
  const {
    scale = -112,
    chroma = 6,
    border,
    mapBlur,
    blur,
    saturate,
    radius,
    fallbackBlur,
    enabled = true,
  } = options;

  React.useEffect(() => {
    if (!enabled) {
      return;
    }

    const el = ref.current;
    if (!el || typeof window === "undefined") {
      return;
    }

    const mediaQuery = window.matchMedia("(prefers-reduced-transparency: reduce)");
    if (mediaQuery.matches) {
      return;
    }

    let instance: LiquidGlassInstance | null = null;
    let cancelled = false;
    let retryId: number | null = null;

    const mountGlass = () => {
      if (cancelled || instance) {
        return;
      }
      if (
        el.offsetWidth > MAX_LIQUID_GLASS_SIDE ||
        el.offsetHeight > MAX_LIQUID_GLASS_SIDE
      ) {
        return;
      }
      if (typeof window.liquidGlass === "function") {
        instance = window.liquidGlass(el, {
          scale,
          chroma,
          ...(border !== undefined ? { border } : {}),
          ...(mapBlur !== undefined ? { mapBlur } : {}),
          ...(blur !== undefined ? { blur } : {}),
          ...(saturate !== undefined ? { saturate } : {}),
          ...(radius !== undefined ? { radius } : {}),
          ...(fallbackBlur !== undefined ? { fallbackBlur } : {}),
        });
      } else {
        retryId = window.setTimeout(mountGlass, 60);
      }
    };

    mountGlass();

    const handlePreferenceChange = () => {
      if (mediaQuery.matches && instance) {
        instance.destroy();
        instance = null;
      } else if (!mediaQuery.matches && !instance) {
        mountGlass();
      }
    };

    mediaQuery.addEventListener("change", handlePreferenceChange);

    return () => {
      cancelled = true;
      if (retryId !== null) {
        window.clearTimeout(retryId);
      }
      mediaQuery.removeEventListener("change", handlePreferenceChange);
      if (instance) {
        instance.destroy();
        instance = null;
      }
    };
  }, [
    ref,
    scale,
    chroma,
    border,
    mapBlur,
    blur,
    saturate,
    radius,
    fallbackBlur,
    enabled,
  ]);
}
