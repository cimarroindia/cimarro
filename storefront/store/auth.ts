"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { User } from "@/types";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isGuest: boolean;
  setUser: (user: User | null) => void;
  setGuest: (isGuest: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      isGuest: false,
      setUser: (user) =>
        set({ user, isAuthenticated: Boolean(user), isGuest: false }),
      setGuest: (isGuest) => set({ isGuest }),
      logout: () =>
        set({ user: null, isAuthenticated: false, isGuest: false }),
    }),
    {
      name: "cimarro-auth-state",
    }
  )
);
