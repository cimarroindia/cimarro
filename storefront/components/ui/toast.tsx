"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useLiquidGlass } from "@/lib/hooks";
import { cn } from "@/lib/utils";

export type ToastVariant = "default" | "success" | "error";

export interface ToastProps {
  open: boolean;
  message: string;
  variant?: ToastVariant;
  onClose: () => void;
  closeLabel?: string;
  className?: string;
}

const toastStyles: Record<ToastVariant, string> = {
  default: "liquid-glass-dark border-white/15 text-white",
  success: "liquid-glass-dark border-white/15 text-white",
  error: "bg-price-red text-white border-price-red",
};

/**
 * Accessible status toast notification dismissible via button or Escape.
 */
export function Toast({
  open,
  message,
  variant = "default",
  onClose,
  closeLabel = "Dismiss",
  className,
}: ToastProps) {
  const toastRef = React.useRef<HTMLDivElement>(null);

  useLiquidGlass(toastRef, {
    scale: -60,
    chroma: 4,
    enabled: open && variant !== "error",
  });

  React.useEffect(() => {
    if (!open) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const Icon =
    variant === "success"
      ? CheckCircle2
      : variant === "error"
        ? AlertCircle
        : Info;

  return (
    <div
      ref={toastRef}
      role="status"
      aria-live="polite"
      className={cn(
        "fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-3 rounded-[2px] border px-4 py-3 shadow-elevated",
        toastStyles[variant],
        className
      )}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      <p className="text-sm font-medium">{message}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        className="ml-auto inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px] hover:bg-white/15 cursor-pointer"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
