"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, X } from "lucide-react";
import { sideDrawerCategories, sideDrawerHelpLinks } from "@/config/nav";
import { shellConfig } from "@/config/shell";
import { siteConfig } from "@/config/site";
import { useUiStore } from "@/store/ui";

/**
 * Mobile/tablet slide-over navigation drawer that closes automatically on route change.
 */
export function SideDrawer() {
  const pathname = usePathname();
  const isOpen = useUiStore((s) => s.isMobileMenuOpen);
  const setOpen = useUiStore((s) => s.setMobileMenuOpen);
  const [expandedLabel, setExpandedLabel] = React.useState<string | null>(null);

  React.useEffect(() => {
    setOpen(false);
  }, [pathname, setOpen]);

  React.useEffect(() => {
    if (!isOpen) {
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, setOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex">
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-black/50"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={siteConfig.brandName}
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 320 }}
            className="relative z-10 flex h-full w-full flex-col bg-white shadow-elevated sm:w-96 sm:max-w-[85vw]"
          >
            {/* Top Bar */}
            <div className="flex h-16 items-center justify-between border-b border-gray-200 px-4">
              <span className="text-base font-bold uppercase tracking-[0.24em] text-black">
                {siteConfig.brandName}
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={shellConfig.drawer.closeLabel}
                className="-mr-2 inline-flex min-h-12 min-w-12 items-center justify-center rounded-[2px] text-black hover:bg-gray-100 cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto px-4 py-5">
              {/* Category Image Cards */}
              <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-gray-600">
                {shellConfig.drawer.categoriesHeading}
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {sideDrawerCategories.map((cat) => {
                  const hasChildren = Boolean(
                    cat.children && cat.children.length > 0
                  );
                  const isExpanded = expandedLabel === cat.label;

                  return (
                    <div
                      key={cat.href}
                      className="flex flex-col overflow-hidden rounded-[2px] border border-gray-200 bg-white"
                    >
                      <Link
                        href={cat.href}
                        className="group relative aspect-[4/5] w-full overflow-hidden bg-gray-100"
                      >
                        {cat.image && (
                          <Image
                            src={cat.image}
                            alt={cat.label}
                            fill
                            sizes="(max-width: 640px) 45vw, 180px"
                            className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                          />
                        )}
                      </Link>

                      {!hasChildren ? (
                        <Link
                          href={cat.href}
                          className="flex min-h-10 items-center px-2.5 py-2 text-xs font-bold uppercase tracking-wider text-black hover:text-accent"
                        >
                          <span className="truncate">{cat.label}</span>
                        </Link>
                      ) : (
                        <>
                          <button
                            type="button"
                            aria-expanded={isExpanded}
                            onClick={() =>
                              setExpandedLabel((prev) =>
                                prev === cat.label ? null : cat.label
                              )
                            }
                            className="flex min-h-10 w-full items-center justify-between px-2.5 py-2 text-xs font-bold uppercase tracking-wider text-black hover:text-accent cursor-pointer"
                          >
                            <span className="truncate">{cat.label}</span>
                            <ChevronDown
                              className={`h-3.5 w-3.5 shrink-0 text-gray-500 transition-transform duration-200 ${
                                isExpanded ? "rotate-180" : ""
                              }`}
                              aria-hidden="true"
                            />
                          </button>

                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.ul
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.2, ease: "easeOut" }}
                                className="overflow-hidden border-t border-gray-100 bg-gray-50 px-2.5 py-1"
                              >
                                {cat.children?.map((sub) => (
                                  <li key={sub.href}>
                                    <Link
                                      href={sub.href}
                                      className="flex min-h-9 items-center text-[11px] font-medium text-gray-700 hover:text-black"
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

              {/* Help Links */}
              <p className="mb-2 mt-6 text-[11px] font-semibold uppercase tracking-[0.14em] text-gray-600">
                {shellConfig.drawer.helpHeading}
              </p>
              <ul className="flex flex-col gap-1">
                {sideDrawerHelpLinks.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="flex min-h-12 items-center text-sm text-gray-700 hover:text-black"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
