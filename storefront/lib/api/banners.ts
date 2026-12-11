import bannersData from "@/data/banners.json";
import storesData from "@/data/stores.json";
import type { Banner, StoreLocation } from "@/types";
import { simulateLatency } from "./delay";

const banners = bannersData as Banner[];
const stores = storesData as StoreLocation[];

/**
 * Fetches hero carousel banners.
 */
export async function getHeroBanners(): Promise<Banner[]> {
  await simulateLatency();
  return banners.filter((b) => b.variant === "hero");
}

/**
 * Fetches promotional banners.
 */
export async function getPromoBanners(): Promise<Banner[]> {
  await simulateLatency();
  return banners.filter((b) => b.variant === "promo");
}

/**
 * Fetches retail store locations, optionally filtered by city.
 */
export async function getStores(city?: string): Promise<StoreLocation[]> {
  await simulateLatency();
  if (!city) {
    return stores;
  }
  const normalized = city.trim().toLowerCase();
  return stores.filter((s) => s.city.toLowerCase() === normalized);
}
