import { z } from "zod";
import { homeConfig, type TrendingTabConfig } from "@/config/home";
import { BannerSchema } from "@/types";
import { getHeroBanners, getPromoBanners } from "./banners";
import { getCategories } from "./categories";

export const HomePayloadSchema = z.object({
  heroBanners: z.array(BannerSchema),
  promoBanners: z.array(BannerSchema),
  promoStrip: z.object({
    eyebrow: z.string(),
    title: z.string(),
    href: z.string(),
  }),
  editorialBanner: z.object({
    title: z.string(),
    tagline: z.string(),
    ctaLabel: z.string(),
    href: z.string(),
    image: z.string().url(),
  }),
  promoTiles: z.array(
    z.object({
      id: z.string(),
      eyebrow: z.string(),
      title: z.string(),
      href: z.string(),
      image: z.string().url(),
    })
  ),
  trendingTabs: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      category: z.string().optional(),
    })
  ),
});

export type HomePayload = z.infer<typeof HomePayloadSchema>;

/**
 * Fetches live home page banners and category-driven trending tabs from Supabase.
 */
export async function getHomeConfig(): Promise<HomePayload> {
  const [heroBanners, promoBanners, categories] = await Promise.all([
    getHeroBanners(),
    getPromoBanners(),
    getCategories(),
  ]);

  const dynamicTabs: TrendingTabConfig[] =
    categories.length > 0
      ? [
          { id: "all", label: "ALL" },
          ...categories.slice(0, 7).map((cat) => ({
            id: cat.slug,
            label: cat.name.toUpperCase(),
            category: cat.slug,
          })),
        ]
      : homeConfig.trendingSection.tabs.map(
          (t): TrendingTabConfig => ({ ...t })
        );

  return {
    heroBanners,
    promoBanners,
    promoStrip: { ...homeConfig.promoStrip },
    editorialBanner: { ...homeConfig.editorialBanner },
    promoTiles: homeConfig.promoTiles.map((t) => ({ ...t })),
    trendingTabs: dynamicTabs,
  };
}
