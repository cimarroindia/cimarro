"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import userData from "@/data/user.json";
import type { Address, Order } from "@/types";

export type CheckoutStep = 1 | 2 | 3;

interface CheckoutState {
  step: CheckoutStep;
  guestPhone: string;
  addresses: Address[];
  selectedAddressId: string;
  paymentMethod: Order["paymentMethod"];
  upiId: string;
  netBankingBank: string;
  acceptedTerms: boolean;
  setStep: (step: CheckoutStep) => void;
  setGuestPhone: (phone: string) => void;
  addAddress: (address: Address) => void;
  updateAddress: (address: Address) => void;
  deleteAddress: (id: string) => void;
  setDefaultAddress: (id: string) => void;
  selectAddress: (id: string) => void;
  setPaymentMethod: (method: Order["paymentMethod"]) => void;
  setUpiId: (upiId: string) => void;
  setNetBankingBank: (bank: string) => void;
  setAcceptedTerms: (accepted: boolean) => void;
  resetProgress: () => void;
}

const initialAddresses = userData.addresses as Address[];

export const useCheckoutStore = create<CheckoutState>()(
  persist(
    (set) => ({
      step: 1,
      guestPhone: "",
      addresses: initialAddresses,
      selectedAddressId: initialAddresses[0]?.id ?? "",
      paymentMethod: "UPI",
      upiId: "",
      netBankingBank: "HDFC Bank",
      acceptedTerms: false,
      setStep: (step) => set({ step }),
      setGuestPhone: (guestPhone) => set({ guestPhone }),
      addAddress: (address) =>
        set((state) => {
          const base = address.isDefault
            ? state.addresses.map((a) => ({ ...a, isDefault: false }))
            : state.addresses;
          return {
            addresses: [address, ...base],
            selectedAddressId: address.id,
          };
        }),
      updateAddress: (address) =>
        set((state) => ({
          addresses: state.addresses.map((a) => {
            if (a.id === address.id) {
              return address;
            }
            return address.isDefault ? { ...a, isDefault: false } : a;
          }),
        })),
      deleteAddress: (id) =>
        set((state) => {
          const next = state.addresses.filter((a) => a.id !== id);
          const nextSelected =
            state.selectedAddressId === id
              ? (next[0]?.id ?? "")
              : state.selectedAddressId;
          return { addresses: next, selectedAddressId: nextSelected };
        }),
      setDefaultAddress: (id) =>
        set((state) => ({
          addresses: state.addresses.map((a) => ({
            ...a,
            isDefault: a.id === id,
          })),
          selectedAddressId: id,
        })),
      selectAddress: (selectedAddressId) => set({ selectedAddressId }),
      setPaymentMethod: (paymentMethod) => set({ paymentMethod }),
      setUpiId: (upiId) => set({ upiId }),
      setNetBankingBank: (netBankingBank) => set({ netBankingBank }),
      setAcceptedTerms: (acceptedTerms) => set({ acceptedTerms }),
      resetProgress: () => set({ step: 1, acceptedTerms: false }),
    }),
    {
      name: "cimarro-checkout",
    }
  )
);
