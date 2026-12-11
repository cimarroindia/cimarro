"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { ExternalLink, LocateFixed, MapPin, Phone } from "lucide-react";
import { pagesConfig } from "@/config/pages";
import { cn } from "@/lib/utils";
import type { StoreLocation } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/shared/EmptyState";
import { SearchBar } from "@/components/shared/SearchBar";
import { SectionHeader } from "@/components/shared/SectionHeader";

const StoresMap = dynamic(
  () => import("@/components/shared/StoresMap").then((m) => m.StoresMap),
  {
    ssr: false,
    loading: () => <Skeleton className="h-80 w-full lg:h-[540px]" />,
  }
);

export interface StoresClientProps {
  stores: readonly StoreLocation[];
}

function haversineKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function isStoreCurrentlyOpen(): boolean {
  const hour = new Date().getHours();
  return hour >= 11 && hour < 21;
}

/**
 * Interactive Store Locator with city filter, geolocation, mobile list/map toggle, and Leaflet+OSM map.
 */
export function StoresClient({ stores }: StoresClientProps) {
  const [query, setQuery] = React.useState("");
  const [selectedCity, setSelectedCity] = React.useState<string>("all");
  const [mobileView, setMobileView] = React.useState<"list" | "map">("list");
  const [selectedStoreId, setSelectedStoreId] = React.useState<string | null>(
    stores[0]?.id ?? null
  );
  const [userCoords, setUserCoords] = React.useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [geoError, setGeoError] = React.useState<string | null>(null);

  const cities = React.useMemo(
    () => Array.from(new Set(stores.map((s) => s.city))),
    [stores]
  );

  const filteredStores = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = stores.filter((s) => {
      const cityMatch = selectedCity === "all" || s.city === selectedCity;
      const queryMatch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q) ||
        s.address.toLowerCase().includes(q) ||
        s.pincode.includes(q);
      return cityMatch && queryMatch;
    });

    if (userCoords) {
      list = [...list].sort(
        (a, b) =>
          haversineKm(userCoords.lat, userCoords.lng, a.lat, a.lng) -
          haversineKm(userCoords.lat, userCoords.lng, b.lat, b.lng)
      );
    }

    return list;
  }, [stores, selectedCity, query, userCoords]);

  const handleUseLocation = () => {
    setGeoError(null);
    if (!navigator.geolocation) {
      setGeoError(pagesConfig.stores.locationUnsupportedError);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      () => {
        setGeoError(pagesConfig.stores.locationDeniedError);
      },
      { timeout: 8000 }
    );
  };

  const openNow = isStoreCurrentlyOpen();

  return (
    <main className="min-h-screen bg-white text-black py-8 md:py-12">
      <div className="container flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <SectionHeader
            eyebrow={pagesConfig.stores.eyebrow}
            title={pagesConfig.stores.title}
          />
          <p className="text-sm text-gray-600">{pagesConfig.stores.subtitle}</p>
        </div>

        {/* Search + Geolocation */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex-1">
            <SearchBar
              value={query}
              onChange={setQuery}
              placeholder={pagesConfig.stores.searchPlaceholder}
            />
          </div>
          <Button
            variant="secondary"
            onClick={handleUseLocation}
            className="shrink-0"
          >
            <LocateFixed className="h-4 w-4 text-accent" aria-hidden="true" />
            <span>{pagesConfig.stores.useLocationLabel}</span>
          </Button>
        </div>

        {geoError && (
          <p className="rounded-[2px] border border-gray-200 bg-peach px-3.5 py-2.5 text-xs font-medium text-black">
            {geoError}
          </p>
        )}

        {/* City Filter Pills */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCity("all")}
            className={cn(
              "min-h-10 shrink-0 rounded-[2px] border px-3 text-xs font-semibold uppercase tracking-wider cursor-pointer",
              selectedCity === "all"
                ? "border-black bg-black text-white"
                : "border-gray-300 bg-white text-black hover:border-black"
            )}
          >
            {pagesConfig.stores.allCitiesLabel}
          </button>
          {cities.map((city) => (
            <button
              key={city}
              type="button"
              onClick={() => setSelectedCity(city)}
              className={cn(
                "min-h-10 shrink-0 rounded-[2px] border px-3 text-xs font-semibold uppercase tracking-wider cursor-pointer",
                selectedCity === city
                  ? "border-black bg-black text-white"
                  : "border-gray-300 bg-white text-black hover:border-black"
              )}
            >
              {city}
            </button>
          ))}
        </div>

        {/* Mobile List / Map Toggle */}
        <div className="grid grid-cols-2 border border-gray-300 rounded-[2px] overflow-hidden lg:hidden">
          <button
            type="button"
            onClick={() => setMobileView("list")}
            className={cn(
              "min-h-11 text-xs font-bold uppercase tracking-wider cursor-pointer",
              mobileView === "list" ? "bg-black text-white" : "bg-white text-black"
            )}
          >
            {pagesConfig.stores.listTabLabel}
          </button>
          <button
            type="button"
            onClick={() => setMobileView("map")}
            className={cn(
              "min-h-11 text-xs font-bold uppercase tracking-wider cursor-pointer",
              mobileView === "map" ? "bg-black text-white" : "bg-white text-black"
            )}
          >
            {pagesConfig.stores.mapTabLabel}
          </button>
        </div>

        {filteredStores.length === 0 ? (
          <EmptyState
            icon={<MapPin className="h-5 w-5" />}
            title={pagesConfig.stores.emptyTitle}
            description={pagesConfig.stores.emptyDescription}
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Store List */}
            <div
              className={cn(
                "flex flex-col gap-3 lg:col-span-5",
                mobileView === "map" && "hidden lg:flex"
              )}
            >
              {filteredStores.map((store) => {
                const isSelected = store.id === selectedStoreId;
                const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  `${store.name}, ${store.address}, ${store.city} ${store.pincode}`
                )}`;

                return (
                  <article
                    key={store.id}
                    onClick={() => setSelectedStoreId(store.id)}
                    className={cn(
                      "flex flex-col gap-2.5 rounded-[2px] border p-4 transition-colors cursor-pointer",
                      isSelected
                        ? "border-black bg-gray-50"
                        : "border-gray-200 bg-white hover:border-gray-400"
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-sm font-bold text-black">
                        {store.name}
                      </h2>
                      <div className="flex items-center gap-1.5">
                        {store.isFlagship && (
                          <Badge variant="new">
                            {pagesConfig.stores.flagshipBadge}
                          </Badge>
                        )}
                        <Badge variant={openNow ? "bestseller" : "promo"}>
                          {openNow
                            ? pagesConfig.stores.openBadge
                            : pagesConfig.stores.closedBadge}
                        </Badge>
                      </div>
                    </div>

                    <p className="text-xs leading-relaxed text-gray-700">
                      {store.address}, {store.city}, {store.state} –{" "}
                      {store.pincode}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600">
                      <span>{store.hours}</span>
                      <a
                        href={`tel:${store.phone}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 font-medium text-black hover:underline"
                      >
                        <Phone className="h-3 w-3" aria-hidden="true" />
                        <span>{store.phone}</span>
                      </a>
                    </div>

                    <div className="pt-1">
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-accent hover:underline underline-offset-4"
                      >
                        <span>{pagesConfig.stores.directionsLabel}</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Map */}
            <div
              className={cn(
                "lg:col-span-7",
                mobileView === "list" && "hidden lg:block"
              )}
            >
              <StoresMap
                stores={filteredStores}
                selectedStoreId={selectedStoreId}
              />
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
