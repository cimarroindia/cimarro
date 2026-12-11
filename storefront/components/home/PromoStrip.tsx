import Link from "next/link";
import { homeConfig } from "@/config/home";

export interface PromoStripProps {
  eyebrow?: string;
  title?: string;
  href?: string;
}

/**
 * Full-width high-contrast promotional strip driven by API or config defaults.
 */
export function PromoStrip({
  eyebrow = homeConfig.promoStrip.eyebrow,
  title = homeConfig.promoStrip.title,
  href = homeConfig.promoStrip.href,
}: PromoStripProps) {
  return (
    <section className="w-full bg-peach border-y border-accent/20">
      <Link
        href={href}
        className="container flex flex-col items-center justify-center gap-1 py-6 text-center md:py-8"
      >
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-black">
          {eyebrow}
        </span>
        <span className="text-2xl font-bold uppercase tracking-tight text-accent md:text-3xl">
          {title}
        </span>
      </Link>
    </section>
  );
}
