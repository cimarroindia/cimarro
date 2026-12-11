"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, User } from "lucide-react";
import { headerNavLinks } from "@/config/nav";
import { shellConfig } from "@/config/shell";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { useIsMounted } from "@/lib/hooks";
import { useCartStore } from "@/store/cart";
import { useUiStore } from "@/store/ui";
import { SearchBar } from "@/components/shared/SearchBar";

/**
 * Sticky global header with scroll-hide/show, mobile hamburger/centered logo, and desktop mega-menu.
 */
export function Header() {
  const router = useRouter();
  const setMobileMenuOpen = useUiStore((s) => s.setMobileMenuOpen);
  const setSearchOpen = useUiStore((s) => s.setSearchOpen);
  const isHidden = useUiStore((s) => s.isHeaderHidden);
  const setHeaderHidden = useUiStore((s) => s.setHeaderHidden);
  const itemCount = useCartStore((s) => s.getItemCount());

  const mounted = useIsMounted();
  const [hasBorder, setHasBorder] = React.useState(false);
  const [activeMega, setActiveMega] = React.useState<string | null>(null);
  const [desktopQuery, setDesktopQuery] = React.useState("");

  const lastScrollY = React.useRef(0);

  React.useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      setHasBorder(currentY > 8);

      const delta = currentY - lastScrollY.current;
      if (currentY > 80 && delta > 6) {
        setHeaderHidden(true);
        setActiveMega(null);
      } else if (delta < -6 || currentY <= 80) {
        setHeaderHidden(false);
      }
      lastScrollY.current = currentY;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [setHeaderHidden]);

  const handleDesktopSearch = (query: string) => {
    const trimmed = query.trim();
    if (!trimmed) {
      router.push("/search");
      return;
    }
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  };

  return (
    <header
      onMouseLeave={() => setActiveMega(null)}
      className={cn(
        "sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md transition-transform duration-200",
        hasBorder ? "border-b border-gray-200" : "border-b border-transparent",
        isHidden ? "-translate-y-full" : "translate-y-0"
      )}
    >
      <div className="container relative flex h-16 items-center justify-between gap-4">
        {/* Mobile / Tablet Left: Hamburger */}
        <div className="flex items-center lg:hidden">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label={shellConfig.header.openMenuLabel}
            className="-ml-2 inline-flex min-h-12 min-w-12 items-center justify-center rounded-[2px] text-black hover:bg-gray-100 cursor-pointer"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Wordmark Logo (dead-centered on mobile, left on lg+) */}
        <Link
          href="/"
          className="absolute left-1/2 -translate-x-1/2 text-lg font-bold uppercase tracking-[0.28em] text-black lg:static lg:translate-x-0 lg:mr-6"
        >
          {siteConfig.brandName}
        </Link>

        {/* Desktop Mega-Menu Navigation */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex lg:items-center lg:gap-6"
        >
          {headerNavLinks.map((item) => {
            const hasFeatured = item.featured.length > 0;
            const isOpen = activeMega === item.label;

            return (
              <div
                key={item.label}
                className="relative"
                onMouseEnter={() =>
                  setActiveMega(hasFeatured ? item.label : null)
                }
              >
                <Link
                  href={item.href}
                  onFocus={() =>
                    setActiveMega(hasFeatured ? item.label : null)
                  }
                  className={cn(
                    "inline-flex min-h-12 items-center text-xs font-semibold uppercase tracking-wider transition-colors",
                    isOpen ? "text-accent" : "text-black hover:text-accent"
                  )}
                >
                  {item.label}
                </Link>

                {hasFeatured && isOpen && (
                  <div className="absolute left-0 top-full w-56 border border-gray-200 bg-white p-4 shadow-elevated rounded-[2px]">
                    <ul className="flex flex-col gap-2">
                      {item.featured.map((sub) => (
                        <li key={sub.label}>
                          <Link
                            href={sub.href}
                            onClick={() => setActiveMega(null)}
                            className="block py-1 text-sm text-gray-700 hover:text-black hover:underline underline-offset-4"
                          >
                            {sub.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-1 lg:ml-auto lg:gap-2">
          {/* Desktop Search Bar */}
          <div className="hidden lg:block lg:w-64">
            <SearchBar
              value={desktopQuery}
              onChange={setDesktopQuery}
              onSubmit={handleDesktopSearch}
              placeholder={shellConfig.header.searchPlaceholder}
            />
          </div>

          {/* Mobile Search Icon */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label={shellConfig.header.searchLabel}
            className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-[2px] text-black hover:bg-gray-100 lg:hidden cursor-pointer"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </button>

          {/* Desktop Wishlist Icon */}
          <Link
            href="/wishlist"
            aria-label={shellConfig.header.wishlistLabel}
            className="hidden lg:inline-flex min-h-12 min-w-12 items-center justify-center rounded-[2px] text-black hover:bg-gray-100"
          >
            <Heart className="h-5 w-5" aria-hidden="true" />
          </Link>

          {/* Account Icon */}
          <Link
            href="/account"
            aria-label={shellConfig.header.accountLabel}
            className="-mr-2 lg:mr-0 inline-flex min-h-12 min-w-12 items-center justify-center rounded-[2px] text-black hover:bg-gray-100"
          >
            <User className="h-5 w-5" aria-hidden="true" />
          </Link>

          {/* Desktop Bag Icon with Live Badge */}
          <Link
            href="/bag"
            aria-label={shellConfig.header.bagLabel}
            className="relative hidden lg:inline-flex min-h-12 min-w-12 items-center justify-center rounded-[2px] text-black hover:bg-gray-100"
          >
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            {mounted && itemCount > 0 && (
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-black">
                {itemCount > 99 ? "99+" : itemCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
