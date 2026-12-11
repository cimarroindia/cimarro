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
 * Full-bleed editorial image banner with overlay headline and tagline.
 */
export function EditorialBanner({
  title = homeConfig.editorialBanner.title,
  tagline = homeConfig.editorialBanner.tagline,
  href = homeConfig.editorialBanner.href,
  image = homeConfig.editorialBanner.image,
}: EditorialBannerProps) {
  return (
    <section className="w-full py-4">
      <Link
        href={href}
        className="group relative block h-72 w-full overflow-hidden bg-gray-900 md:h-[420px]"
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
        <div className="container absolute inset-x-0 bottom-8 flex flex-col items-start gap-1.5 text-white md:bottom-12">
          <h2 className="text-2xl font-bold uppercase tracking-tight md:text-4xl">
            {title}
          </h2>
          <p className="text-sm text-gray-200">{tagline}</p>
        </div>
      </Link>
    </section>
  );
}
