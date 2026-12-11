import Image from "next/image";
import Link from "next/link";
import { homeConfig } from "@/config/home";

export interface EditorialBannerProps {
  title?: string;
  tagline?: string;
  href?: string;
  image?: string;
}

/**
 * Mobile: full-bleed single editorial banner.
 * Desktop: 3-column edge-to-edge editorial trio.
 */
export function EditorialBanner({
  title = homeConfig.editorialBanner.title,
  tagline = homeConfig.editorialBanner.tagline,
  href = homeConfig.editorialBanner.href,
  image = homeConfig.editorialBanner.image,
}: EditorialBannerProps) {
  return (
    <section className="w-full py-4">
      {/* Mobile Single Banner */}
      <Link
        href={href}
        className="group relative block h-72 w-full overflow-hidden bg-gray-900 lg:hidden"
      >
        <Image
          src={image}
          alt={title}
          fill
          sizes="100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent"
        />
        <div className="container absolute inset-x-0 bottom-8 flex flex-col items-start gap-1.5 text-white">
          <h2 className="text-2xl font-bold uppercase tracking-tight">
            {title}
          </h2>
          <p className="text-sm text-gray-200">{tagline}</p>
        </div>
      </Link>

      {/* Desktop 3-Column Editorial Trio */}
      <div className="hidden lg:container lg:grid lg:grid-cols-3 lg:gap-0">
        {homeConfig.editorialTrio.map((item) => (
          <Link
            key={item.id}
            href={item.href}
            className="group relative block aspect-[4/5] w-full overflow-hidden bg-gray-900"
          >
            <Image
              src={item.image}
              alt={item.title}
              fill
              sizes="33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"
            />
            <div className="absolute inset-x-5 bottom-6 flex items-end justify-between gap-3 text-white">
              <h2 className="text-2xl font-bold uppercase tracking-tight leading-none">
                {item.title}
              </h2>
              <p className="max-w-[140px] text-right text-[11px] uppercase tracking-wider text-gray-200 leading-tight">
                {item.tagline}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
