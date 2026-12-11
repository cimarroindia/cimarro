import Image from "next/image";
import Link from "next/link";
import { homeConfig } from "@/config/home";
import type { Category } from "@/types";
import { SectionHeader } from "@/components/shared/SectionHeader";

export interface CategoryGridProps {
  categories: readonly Category[];
}

/**
 * Mobile: 3-column bordered category grid with centered SHOP ALL.
 * Desktop: 6-column borderless category strip with left-aligned SHOP ALL.
 */
export function CategoryGrid({ categories }: CategoryGridProps) {
  const mobileCategories = categories.slice(0, 9);
  const desktopCategories = categories.slice(0, 6);

  return (
    <section className="py-10 md:py-12">
      <div className="container flex flex-col gap-6">
        <div className="lg:max-w-xs">
          <SectionHeader
            eyebrow={homeConfig.categorySection.eyebrow}
            title={homeConfig.categorySection.title}
            fullRule
          />
        </div>

        {/* Mobile 3-col bordered grid */}
        <div className="grid grid-cols-3 border-l border-t border-gray-200 lg:hidden">
          {mobileCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/collections/${cat.slug}`}
              className="group flex flex-col items-center justify-between gap-1 border-b border-r border-gray-200 bg-white p-1 text-center transition-colors hover:bg-gray-50"
            >
              <span className="px-1 pt-1.5 text-[11px] font-bold uppercase tracking-wider text-black">
                {cat.name}
              </span>
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-none bg-gray-100">
                <Image
                  src={cat.image}
                  alt={cat.name}
                  fill
                  sizes="33vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03] group-active:scale-[1.03]"
                />
              </div>
            </Link>
          ))}
        </div>

        {/* Desktop 6-col clean horizontal strip */}
        <div className="hidden lg:grid lg:grid-cols-6 lg:gap-4">
          {desktopCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/collections/${cat.slug}`}
              className="group flex flex-col items-center gap-1.5 text-center"
            >
              <span className="text-xs font-bold uppercase tracking-wider text-black group-hover:text-accent transition-colors">
                {cat.name}
              </span>
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[2px] bg-gray-50">
                <Image
                  src={cat.image}
                  alt={cat.name}
                  fill
                  sizes="180px"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                />
              </div>
            </Link>
          ))}
        </div>

        <div className="flex justify-center pt-1 lg:justify-start">
          <Link
            href={homeConfig.categorySection.shopAllHref}
            className="inline-flex min-h-12 items-center border-b-2 border-black px-2 text-xs font-bold uppercase tracking-[0.2em] text-black hover:border-accent hover:text-accent transition-colors lg:px-0"
          >
            {homeConfig.categorySection.shopAllLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
