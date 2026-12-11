"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Clock,
  Loader2,
  TrendingUp,
  X,
} from "lucide-react";
import { searchConfig } from "@/config/search";
import { getCategories } from "@/lib/api/categories";
import { getProducts } from "@/lib/api/products";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/store/ui";
import type { Category, Product } from "@/types";

interface SuggestionEntry {
  key: string;
  label: string;
  href: string;
  type: "category" | "product";
  image?: string;
  price?: number;
}

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const trimmed = query.trim();
  if (!trimmed) {
    return <>{text}</>;
  }
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`(${escaped})`, "ig");
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, idx) =>
        part.toLowerCase() === trimmed.toLowerCase() ? (
          <mark
            key={idx}
            className="bg-peach px-0.5 font-semibold text-black rounded-[2px]"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={idx}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

/**
 * Full-screen search overlay with recent/trending queries, 250ms debounced suggestions, and arrow-key navigation.
 */
export function SearchOverlay() {
  const router = useRouter();
  const isOpen = useUiStore((s) => s.isSearchOpen);
  const setOpen = useUiStore((s) => s.setSearchOpen);

  const inputRef = React.useRef<HTMLInputElement>(null);
  const [query, setQuery] = React.useState("");
  const [recentSearches, setRecentSearches] = React.useState<string[]>([]);
  const [categories, setCategories] = React.useState<Category[]>([]);
  const [productHits, setProductHits] = React.useState<Product[]>([]);
  const [isSearching, setIsSearching] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(-1);

  React.useEffect(() => {
    const t = window.setTimeout(() => {
      try {
        const raw = window.localStorage.getItem(searchConfig.storageKey);
        if (raw) {
          const parsed = JSON.parse(raw) as unknown;
          if (Array.isArray(parsed)) {
            setRecentSearches(
              parsed.filter((v): v is string => typeof v === "string")
            );
          }
        }
      } catch {
        // ignore storage errors
      }
    }, 0);
    return () => window.clearTimeout(t);
  }, []);

  React.useEffect(() => {
    if (!isOpen) {
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      setActiveIndex(-1);
      inputRef.current?.focus();
    }, 30);

    if (categories.length === 0) {
      void getCategories().then(setCategories).catch(() => {});
    }

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen, categories.length]);

  React.useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      const t = window.setTimeout(() => {
        setProductHits([]);
        setIsSearching(false);
        setActiveIndex(-1);
      }, 0);
      return () => window.clearTimeout(t);
    }

    let cancelled = false;
    const timer = window.setTimeout(async () => {
      if (!cancelled) {
        setIsSearching(true);
      }
      try {
        const res = await getProducts({ q: trimmed, limit: 6 });
        if (!cancelled) {
          setProductHits(res.items);
          setActiveIndex(-1);
        }
      } catch {
        if (!cancelled) {
          setProductHits([]);
        }
      } finally {
        if (!cancelled) {
          setIsSearching(false);
        }
      }
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  const saveRecent = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) {
      return;
    }
    const next = [
      trimmed,
      ...recentSearches.filter(
        (item) => item.toLowerCase() !== trimmed.toLowerCase()
      ),
    ].slice(0, searchConfig.maxRecent);

    setRecentSearches(next);
    try {
      window.localStorage.setItem(
        searchConfig.storageKey,
        JSON.stringify(next)
      );
    } catch {
      // ignore storage errors
    }
  };

  const removeRecent = (term: string) => {
    const next = recentSearches.filter((item) => item !== term);
    setRecentSearches(next);
    try {
      window.localStorage.setItem(
        searchConfig.storageKey,
        JSON.stringify(next)
      );
    } catch {
      // ignore storage errors
    }
  };

  const clearAllRecent = () => {
    setRecentSearches([]);
    try {
      window.localStorage.removeItem(searchConfig.storageKey);
    } catch {
      // ignore storage errors
    }
  };

  const navigateToSearch = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) {
      return;
    }
    saveRecent(trimmed);
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  const navigateToHref = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  const matchedCategories = React.useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return [];
    }
    return categories
      .filter((c) => c.name.toLowerCase().includes(trimmed))
      .slice(0, 3);
  }, [categories, query]);

  const suggestions: SuggestionEntry[] = React.useMemo(() => {
    const catItems: SuggestionEntry[] = matchedCategories.map((c) => ({
      key: `cat-${c.id}`,
      label: c.name,
      href: `/collections/${c.slug}`,
      type: "category",
    }));
    const prodItems: SuggestionEntry[] = productHits.map((p) => ({
      key: `prod-${p.id}`,
      label: p.name,
      href: `/product/${p.slug}`,
      type: "product",
      image: p.images[0],
      price: p.price,
    }));
    return [...catItems, ...prodItems];
  }, [matchedCategories, productHits]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      return;
    }

    if (event.key === "ArrowDown" && suggestions.length > 0) {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
      return;
    }

    if (event.key === "ArrowUp" && suggestions.length > 0) {
      event.preventDefault();
      setActiveIndex((prev) =>
        prev <= 0 ? suggestions.length - 1 : prev - 1
      );
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        navigateToHref(suggestions[activeIndex].href);
      } else {
        navigateToSearch(query);
      }
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={searchConfig.placeholder}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex flex-col bg-white text-black"
        >
          {/* Top Input Bar */}
          <div className="border-b border-gray-200 bg-white">
            <div className="container flex h-16 items-center gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={searchConfig.backLabel}
                className="-ml-2 inline-flex min-h-12 min-w-12 items-center justify-center rounded-[2px] text-black hover:bg-gray-100 cursor-pointer"
              >
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </button>

              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={searchConfig.placeholder}
                aria-label={searchConfig.placeholder}
                aria-activedescendant={
                  activeIndex >= 0 && suggestions[activeIndex]
                    ? suggestions[activeIndex].key
                    : undefined
                }
                className="min-h-12 flex-1 bg-transparent text-sm text-black placeholder:text-gray-600 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
              />

              {isSearching ? (
                <Loader2
                  className="h-4 w-4 animate-spin text-gray-600"
                  aria-hidden="true"
                />
              ) : (
                query.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      inputRef.current?.focus();
                    }}
                    aria-label={searchConfig.clearLabel}
                    className="-mr-2 inline-flex min-h-12 min-w-12 items-center justify-center rounded-[2px] text-gray-600 hover:text-black cursor-pointer"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>
                )
              )}
            </div>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto py-6">
            <div className="container flex flex-col gap-8">
              {query.trim().length === 0 ? (
                <>
                  {/* Recent Searches */}
                  {recentSearches.length > 0 && (
                    <section className="flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <h2 className="text-xs font-bold uppercase tracking-wider text-gray-600">
                          {searchConfig.recentHeading}
                        </h2>
                        <button
                          type="button"
                          onClick={clearAllRecent}
                          className="text-xs font-semibold text-gray-600 hover:text-black underline underline-offset-4 cursor-pointer"
                        >
                          {searchConfig.clearRecentLabel}
                        </button>
                      </div>
                      <ul className="divide-y divide-gray-200 border-y border-gray-200">
                        {recentSearches.map((term) => (
                          <li
                            key={term}
                            className="flex min-h-12 items-center justify-between gap-2"
                          >
                            <button
                              type="button"
                              onClick={() => navigateToSearch(term)}
                              className="flex flex-1 items-center gap-3 py-3 text-left text-sm text-black hover:text-accent cursor-pointer"
                            >
                              <Clock
                                className="h-4 w-4 shrink-0 text-gray-500"
                                aria-hidden="true"
                              />
                              <span>{term}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => removeRecent(term)}
                              aria-label={`${searchConfig.removeRecentPrefix} ${term}`}
                              className="inline-flex h-10 w-10 items-center justify-center text-gray-500 hover:text-black cursor-pointer"
                            >
                              <X className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {/* Trending Searches */}
                  <section className="flex flex-col gap-3">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-gray-600">
                      {searchConfig.trendingHeading}
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {searchConfig.trendingQueries.map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => navigateToSearch(term)}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-[2px] border border-gray-300 bg-white px-3.5 text-xs font-semibold text-black hover:border-black hover:bg-gray-50 cursor-pointer"
                        >
                          <TrendingUp
                            className="h-3.5 w-3.5 text-accent"
                            aria-hidden="true"
                          />
                          <span>{term}</span>
                        </button>
                      ))}
                    </div>
                  </section>
                </>
              ) : (
                /* Live Suggestions */
                <div className="flex flex-col gap-4" role="listbox">
                  {suggestions.length === 0 && !isSearching ? (
                    <p className="text-sm text-gray-600">
                      {searchConfig.noSuggestionsText}
                    </p>
                  ) : (
                    <ul className="divide-y divide-gray-200 border-y border-gray-200">
                      {suggestions.map((item, idx) => {
                        const isActive = idx === activeIndex;
                        return (
                          <li key={item.key} id={item.key} role="option" aria-selected={isActive}>
                            <button
                              type="button"
                              onClick={() => navigateToHref(item.href)}
                              className={cn(
                                "flex w-full items-center gap-3 px-2 py-3 text-left transition-colors cursor-pointer",
                                isActive ? "bg-gray-100" : "hover:bg-gray-50"
                              )}
                            >
                              {item.type === "product" && item.image ? (
                                <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-[2px] border border-gray-200 bg-gray-100">
                                  <Image
                                    src={item.image}
                                    alt={item.label}
                                    fill
                                    sizes="44px"
                                    className="object-cover"
                                  />
                                </div>
                              ) : (
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[2px] border border-gray-200 bg-gray-50 text-xs font-bold uppercase text-accent">
                                  CAT
                                </span>
                              )}

                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-black">
                                  <HighlightMatch text={item.label} query={query} />
                                </p>
                                {item.type === "product" &&
                                  typeof item.price === "number" && (
                                    <p className="text-xs font-semibold text-price-red">
                                      {formatINR(item.price)}
                                    </p>
                                  )}
                              </div>

                              <ArrowUpRight
                                className="h-4 w-4 shrink-0 text-gray-500"
                                aria-hidden="true"
                              />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
