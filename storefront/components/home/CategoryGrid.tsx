import Image from "next/image";
import Link from "next/link";
import { homeConfig } from "@/config/home";
import type { Category } from "@/types";
import { SectionHeader } from "@/components/shared/SectionHeader";

export interface CategoryGridProps {
  categories: readonly Category[];
}

/**
 * 3-column bordered category grid with hover/tap scale and centered SHOP ALL link.
 */
export function CategoryGrid({ categories }: CategoryGridProps) {
  const displayCategories = categories.slice(0, 9);

  return (
    <section className="py-10 md:py-14">
      <div className="container flex flex-col gap-6">
        <SectionHeader
          eyebrow={homeConfig.categorySection.eyebrow}
          title={homeConfig.categorySection.title}
          fullRule
        />

        <div className="grid grid-cols-3 border-l border-t border-gray-200">
          {displayCategories.map((cat) => (
            <Link
              key={cat.id}
              href={`/collections/${cat.slug}`}
              className="group flex flex-col items-center justify-between gap-2 border-b border-r border-gray-200 bg-white p-3 text-center transition-colors hover:bg-gray-50 md:p-5"
            >
              <span className="text-[11px] font-bold uppercase tracking-wider text-black">
                {cat.name}
              </span>
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[2px] bg-gray-100">
                <Image
                  src={cat.image}
                  alt={cat.name}
                  fill
                  sizes="(max-width: 768px) 33vw, 20vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.03] group-active:scale-[1.03]"
                />
              </div>
            </Link>
          ))}
        </div>

        <div className="flex justify-center pt-1">
          <Link
            href={homeConfig.categorySection.shopAllHref}
            className="inline-flex min-h-12 items-center border-b-2 border-black px-2 text-xs font-bold uppercase tracking-[0.2em] text-black hover:border-accent hover:text-accent transition-colors"
          >
            {homeConfig.categorySection.shopAllLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
