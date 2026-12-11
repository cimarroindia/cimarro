"use client";

import * as React from "react";
import type { StoreLocation } from "@/types";

interface LeafletMap {
  remove: () => void;
  setView: (center: [number, number], zoom: number) => void;
}

interface LeafletLayer {
  addTo: (map: LeafletMap) => LeafletLayer;
  bindPopup: (html: string) => LeafletLayer;
}

interface LeafletGlobal {
  map: (el: HTMLElement) => LeafletMap;
  tileLayer: (url: string, opts: { attribution: string }) => LeafletLayer;
  circleMarker: (
    latlng: [number, number],
    opts: { radius: number; color: string; fillColor: string; fillOpacity: number }
  ) => LeafletLayer;
}

declare global {
  interface Window {
    L?: LeafletGlobal;
  }
}

export interface StoresMapProps {
  stores: readonly StoreLocation[];
  selectedStoreId?: string | null;
}

/**
 * OpenStreetMap + Leaflet interactive map loaded without API keys.
 */
export function StoresMap({ stores, selectedStoreId }: StoresMapProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const mapRef = React.useRef<LeafletMap | null>(null);
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    if (window.L) {
      const t = window.setTimeout(() => setReady(true), 0);
      return () => window.clearTimeout(t);
    }

    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.async = true;
    script.onload = () => setReady(true);
    document.body.appendChild(script);
  }, []);

  React.useEffect(() => {
    if (!ready || !window.L || !containerRef.current) {
      return;
    }

    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const L = window.L;
    const focusStore =
      stores.find((s) => s.id === selectedStoreId) ?? stores[0];
    const center: [number, number] = focusStore
      ? [focusStore.lat, focusStore.lng]
      : [20.5937, 78.9629];

    const map = L.map(containerRef.current);
    map.setView(center, selectedStoreId ? 13 : 5);

    const tileUrl =
      process.env.NEXT_PUBLIC_MAP_TILE_URL ??
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
    const attribution =
      process.env.NEXT_PUBLIC_MAP_ATTRIBUTION ??
      "&copy; OpenStreetMap contributors";

    L.tileLayer(tileUrl, { attribution }).addTo(map);

    for (const store of stores) {
      L.circleMarker([store.lat, store.lng], {
        radius: store.id === selectedStoreId ? 10 : 7,
        color: "#000000",
        fillColor: "#E8552D",
        fillOpacity: 0.9,
      })
        .addTo(map)
        .bindPopup(
          `<strong>${store.name}</strong><br/>${store.address}, ${store.city}`
        );
    }

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [ready, stores, selectedStoreId]);

  return (
    <div className="relative h-80 w-full overflow-hidden rounded-[2px] border border-gray-200 bg-gray-100 lg:h-[540px]">
      <div ref={containerRef} className="h-full w-full" />
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center text-xs text-gray-600">
          Loading OpenStreetMap...
        </div>
      )}
    </div>
  );
}
