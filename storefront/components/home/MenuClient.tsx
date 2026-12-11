"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Search } from "lucide-react";
import {
  menuCategoryList,
  menuSearchPlaceholders,
  menuStoryCards,
} from "@/config/categories";
import { cn } from "@/lib/utils";
import { useUiStore } from "@/store/ui";
import { Badge } from "@/components/ui/badge";

/**
 * Mobile-first Menu directory with rotating search trigger, 16:10 story scroller, and 52px category rows.
 */
export function MenuClient() {
  const setSearchOpen = useUiStore((s) => s.setSearchOpen);
  const [placeholderIndex, setPlaceholderIndex] = React.useState(0);
  const [openAccordionId, setOpenAccordionId] = React.useState<string | null>(
    null
  );
  const [selectedRowId, setSelectedRowId] = React.useState<string>("shop-all");

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % menuSearchPlaceholders.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <main className="min-h-screen bg-white text-black pb-8">
      {/* Search Trigger Bar */}
      <div className="border-b border-gray-200 bg-white py-3">
        <div className="container">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex min-h-12 w-full items-center gap-3 rounded-[2px] border border-gray-300 bg-gray-50 px-3.5 text-left text-sm text-gray-600 hover:border-black transition-colors cursor-pointer"
          >
            <Search className="h-4 w-4 shrink-0 text-black" aria-hidden="true" />
            <span className="truncate">
              {menuSearchPlaceholders[placeholderIndex]}
            </span>
          </button>
        </div>
      </div>

      {/* Story-Style Horizontal 16:10 Scroller */}
      <section className="border-b border-gray-200 py-5">
        <div className="container">
          <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1">
            {menuStoryCards.map((story) => (
              <Link
                key={story.id}
                href={story.href}
                className="group relative aspect-[16/10] w-60 shrink-0 snap-start overflow-hidden rounded-[2px] border border-gray-200 bg-gray-100 md:w-72"
              >
                <Image
                  src={story.image}
                  alt={story.title}
                  fill
                  sizes="288px"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
                />
                <div className="absolute inset-x-3 bottom-3 text-white">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-peach">
                    {story.subtitle}
                  </p>
                  <p className="text-sm font-bold uppercase tracking-wide">
                    {story.title}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Category Image Cards */}
      <section aria-label="Categories" className="container pt-3">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">
          {menuCategoryList.map((item) => {
            const hasChildren = Boolean(item.children && item.children.length > 0);
            const isExpanded = openAccordionId === item.id;
            const isSelected = selectedRowId === item.id;

            return (
              <div
                key={item.id}
                className={cn(
                  "flex flex-col overflow-hidden rounded-[2px] border border-gray-200 bg-white transition-colors",
                  isSelected && "border-black"
                )}
              >
                <Link
                  href={item.href}
                  onClick={() => setSelectedRowId(item.id)}
                  className="group relative aspect-[4/5] w-full overflow-hidden bg-gray-100"
                >
                  {item.image && (
                    <Image
                      src={item.image}
                      alt={item.label}
                      fill
                      sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 20vw"
                      className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  )}
                  {item.badge && (
                    <span className="absolute left-2 top-2 z-10">
                      <Badge variant={item.badge.variant}>
                        {item.badge.text}
                      </Badge>
                    </span>
                  )}
                </Link>

                {!hasChildren ? (
                  <Link
                    href={item.href}
                    onClick={() => setSelectedRowId(item.id)}
                    className="flex min-h-11 items-center px-3 py-2 text-xs font-bold uppercase tracking-wider text-black hover:text-accent"
                  >
                    <span className="truncate">{item.label}</span>
                  </Link>
                ) : (
                  <>
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => {
                        setSelectedRowId(item.id);
                        setOpenAccordionId(isExpanded ? null : item.id);
                      }}
                      className="flex min-h-11 w-full items-center justify-between px-3 py-2 text-left text-xs font-bold uppercase tracking-wider text-black hover:text-accent cursor-pointer"
                    >
                      <span className="truncate">{item.label}</span>
                      <ChevronDown
                        className={cn(
                          "h-4 w-4 shrink-0 text-gray-600 transition-transform duration-200",
                          isExpanded && "rotate-180"
                        )}
                        aria-hidden="true"
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isExpanded && item.children && (
                        <motion.ul
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2, ease: "easeOut" }}
                          className="overflow-hidden border-t border-gray-100 bg-gray-50 px-3 py-1"
                        >
                          {item.children.map((sub) => (
                            <li key={sub.id}>
                              <Link
                                href={sub.href}
                                className="flex min-h-9 items-center text-xs font-medium text-gray-700 hover:text-black"
                              >
                                {sub.label}
                              </Link>
                            </li>
                          ))}
                        </motion.ul>
                      )}
                    </AnimatePresence>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
