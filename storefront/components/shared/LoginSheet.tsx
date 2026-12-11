"use client";

import * as React from "react";
import { accountConfig } from "@/config/account";
import { BottomSheet } from "./BottomSheet";
import { LoginForm } from "./LoginForm";

export interface LoginSheetProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Mobile login BottomSheet wrapper around LoginForm.
 */
export function LoginSheet({ open, onClose }: LoginSheetProps) {
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={accountConfig.login.title}
    >
      <React.Suspense fallback={null}>
        <LoginForm onSuccess={onClose} />
      </React.Suspense>
    </BottomSheet>
  );
}
