import Image from "next/image";
import Link from "next/link";
import { homeConfig } from "@/config/home";

export interface PromoTileItem {
  id: string;
  eyebrow: string;
  title: string;
  href: string;
  image: string;
}

export interface PromoTilePairProps {
  tiles?: readonly PromoTileItem[];
}

/**
 * Two side-by-side square promotional tiles with overlay labels.
 */
export function PromoTilePair({
  tiles = homeConfig.promoTiles,
}: PromoTilePairProps) {
  return (
    <section className="py-6">
      <div className="container grid grid-cols-2 gap-3 md:gap-5">
        {tiles.map((tile) => (
          <Link
            key={tile.id}
            href={tile.href}
            className="group relative aspect-square overflow-hidden rounded-[2px] border border-gray-200 bg-gray-100"
          >
            <Image
              src={tile.image}
              alt={tile.title}
              fill
              sizes="(max-width: 768px) 50vw, 45vw"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent"
            />
            <div className="absolute inset-x-3 bottom-3 flex flex-col gap-0.5 text-white md:inset-x-5 md:bottom-5">
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-peach">
                {tile.eyebrow}
              </span>
              <span className="text-sm font-bold uppercase tracking-tight md:text-xl">
                {tile.title}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
