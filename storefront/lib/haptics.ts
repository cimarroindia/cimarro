"use client";

export type HapticPattern = "light" | "medium" | "success" | "error";

const HAPTIC_PATTERNS: Record<HapticPattern, number | number[]> = {
  light: 12,
  medium: 22,
  success: [14, 28, 20],
  error: [25, 35, 25],
};

/**
 * Triggers subtle tactile vibration on supported devices (Android / mobile browsers).
 * Safely no-ops on unsupported browsers or when reduced motion is preferred.
 */
export function triggerHaptic(pattern: HapticPattern = "light"): void {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return;
  }
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  if (typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(HAPTIC_PATTERNS[pattern]);
    } catch {
      // ignore unsupported vibration errors
    }
  }
}
