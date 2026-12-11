import { z } from "zod";
import bannersData from "@/data/banners.json";
import { homeConfig, type TrendingTabConfig } from "@/config/home";
import { BannerSchema, type Banner } from "@/types";
import { apiRequest, USE_MOCK_API } from "./client";
import { simulateLatency } from "./delay";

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

const banners = bannersData as Banner[];

/**
 * Fetches CMS/admin-driven home page banners, editorial blocks, and trending tabs.
 */
export async function getHomeConfig(): Promise<HomePayload> {
  if (!USE_MOCK_API) {
    return apiRequest<HomePayload>("/home", {
      responseSchema: HomePayloadSchema,
    });
  }

  await simulateLatency(150, 300);

  return {
    heroBanners: banners.filter((b) => b.variant === "hero"),
    promoBanners: banners.filter((b) => b.variant === "promo"),
    promoStrip: { ...homeConfig.promoStrip },
    editorialBanner: { ...homeConfig.editorialBanner },
    promoTiles: homeConfig.promoTiles.map((t) => ({ ...t })),
    trendingTabs: homeConfig.trendingSection.tabs.map(
      (t): TrendingTabConfig => ({ ...t })
    ),
  };
}
