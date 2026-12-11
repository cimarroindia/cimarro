import { getCategories } from "@/lib/api/categories";
import { getHomeConfig } from "@/lib/api/home";
import { getProducts } from "@/lib/api/products";
import { getReels } from "@/lib/api/reels";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { EditorialBanner } from "@/components/home/EditorialBanner";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { NewArrivalsCarousel } from "@/components/home/NewArrivalsCarousel";
import { PromoStrip } from "@/components/home/PromoStrip";
import { PromoTilePair } from "@/components/home/PromoTilePair";
import { ShopTheLookReels } from "@/components/home/ShopTheLookReels";
import { TrendingSection } from "@/components/home/TrendingSection";
import { TrustRow } from "@/components/home/TrustRow";
import { VideoReviewsSection } from "@/components/home/VideoReviewsSection";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [homeData, categories, trendingResult, newArrivalsResult, reels] =
    await Promise.all([
      getHomeConfig(),
      getCategories(),
      getProducts({ limit: 10 }),
      getProducts({ category: "new-arrivals", limit: 8 }),
      getReels(),
    ]);

  return (
    <main className="min-h-screen bg-white text-black">
      <HeroCarousel banners={homeData.heroBanners} />
      <CategoryGrid categories={categories} />
      <PromoStrip {...homeData.promoStrip} />
      <EditorialBanner {...homeData.editorialBanner} />
      <PromoTilePair tiles={homeData.promoTiles} />
      <TrendingSection
        initialProducts={trendingResult.items}
        tabs={homeData.trendingTabs}
      />
      <ShopTheLookReels
        initialReels={reels}
        fallbackProducts={newArrivalsResult.items}
      />
      <NewArrivalsCarousel products={newArrivalsResult.items} />
      <TrustRow />
      <VideoReviewsSection />
    </main>
  );
}
