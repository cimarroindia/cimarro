"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "@/types";

interface RecentlyViewedState {
  items: Product[];
  addProduct: (product: Product) => void;
  clearHistory: () => void;
}

export const useRecentlyViewedStore = create<RecentlyViewedState>()(
  persist(
    (set) => ({
      items: [],
      addProduct: (product) =>
        set((state) => {
          const filtered = state.items.filter((p) => p.id !== product.id);
          return { items: [product, ...filtered].slice(0, 10) };
        }),
      clearHistory: () => set({ items: [] }),
    }),
    {
      name: "cimarro-recently-viewed",
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.items = state.items.filter(
            (p) =>
              p.images?.[0] &&
              !p.images[0].includes("picsum.photos") &&
              !p.images[0].includes("images.unsplash.com")
          );
        }
      },
    }
  )
);
