"use client";

import { create } from "zustand";

interface UiState {
  isCartOpen: boolean;
  isSearchOpen: boolean;
  isMobileMenuOpen: boolean;
  isHeaderHidden: boolean;
  bagBumpCount: number;
  setCartOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setMobileMenuOpen: (open: boolean) => void;
  setHeaderHidden: (hidden: boolean) => void;
  triggerBagBump: () => void;
}

export const useUiStore = create<UiState>((set) => ({
  isCartOpen: false,
  isSearchOpen: false,
  isMobileMenuOpen: false,
  isHeaderHidden: false,
  bagBumpCount: 0,
  setCartOpen: (isCartOpen) => set({ isCartOpen }),
  setSearchOpen: (isSearchOpen) => set({ isSearchOpen }),
  setMobileMenuOpen: (isMobileMenuOpen) => set({ isMobileMenuOpen }),
  setHeaderHidden: (isHeaderHidden) => set({ isHeaderHidden }),
  triggerBagBump: () =>
    set((state) => ({ bagBumpCount: state.bagBumpCount + 1 })),
}));
