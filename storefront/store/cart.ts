"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem, SizeCode } from "@/types";

interface CartState {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (productId: string, size: SizeCode, color: string) => void;
  updateQuantity: (
    productId: string,
    size: SizeCode,
    color: string,
    quantity: number
  ) => void;
  clearCart: () => void;
  getItemCount: () => number;
  getSubtotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) =>
        set((state) => {
          const existingIndex = state.items.findIndex(
            (i) =>
              i.productId === item.productId &&
              i.size === item.size &&
              i.color === item.color
          );
          if (existingIndex > -1) {
            const updated = [...state.items];
            const current = updated[existingIndex];
            updated[existingIndex] = {
              ...current,
              quantity: Math.min(10, current.quantity + item.quantity),
            };
            return { items: updated };
          }
          return { items: [...state.items, item] };
        }),
      removeItem: (productId, size, color) =>
        set((state) => ({
          items: state.items.filter(
            (i) =>
              !(
                i.productId === productId &&
                i.size === size &&
                i.color === color
              )
          ),
        })),
      updateQuantity: (productId, size, color, quantity) =>
        set((state) => {
          if (quantity <= 0) {
            return {
              items: state.items.filter(
                (i) =>
                  !(
                    i.productId === productId &&
                    i.size === size &&
                    i.color === color
                  )
              ),
            };
          }
          return {
            items: state.items.map((i) =>
              i.productId === productId &&
              i.size === size &&
              i.color === color
                ? { ...i, quantity: Math.min(10, quantity) }
                : i
            ),
          };
        }),
      clearCart: () => set({ items: [] }),
      getItemCount: () =>
        get().items.reduce((sum, item) => sum + item.quantity, 0),
      getSubtotal: () =>
        get().items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    }),
    {
      name: "cimarro-cart",
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.items = state.items.filter(
            (i) =>
              i.image &&
              !i.image.includes("picsum.photos") &&
              !i.image.includes("images.unsplash.com")
          );
        }
      },
    }
  )
);
