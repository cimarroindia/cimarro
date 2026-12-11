"use client";

import * as React from "react";
import { Toast, type ToastVariant } from "@/components/ui/toast";

interface ToastContextValue {
  showToast: (message: string, variant?: ToastVariant) => void;
  hideToast: () => void;
}

const ToastContext = React.createContext<ToastContextValue | null>(null);

/**
 * Global toast provider allowing any client component to trigger accessible notifications.
 */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const [message, setMessage] = React.useState("");
  const [variant, setVariant] = React.useState<ToastVariant>("default");
  const timerRef = React.useRef<number | null>(null);

  const hideToast = React.useCallback(() => {
    setOpen(false);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const showToast = React.useCallback(
    (nextMessage: string, nextVariant: ToastVariant = "default") => {
      setMessage(nextMessage);
      setVariant(nextVariant);
      setOpen(true);

      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setOpen(false);
        timerRef.current = null;
      }, 3600);
    },
    []
  );

  React.useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, hideToast }}>
      {children}
      <Toast
        open={open}
        message={message}
        variant={variant}
        onClose={hideToast}
      />
    </ToastContext.Provider>
  );
}

/**
 * Hook to trigger global toast notifications.
 */
export function useToast(): ToastContextValue {
  const ctx = React.useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider.");
  }
  return ctx;
}
