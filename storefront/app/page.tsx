import { getCategories } from "@/lib/api/categories";
import { getHomeConfig } from "@/lib/api/home";
import { getProducts } from "@/lib/api/products";
import { CategoryGrid } from "@/components/home/CategoryGrid";
import { EditorialBanner } from "@/components/home/EditorialBanner";
import { HeroCarousel } from "@/components/home/HeroCarousel";
import { NewArrivalsCarousel } from "@/components/home/NewArrivalsCarousel";
import { PromoStrip } from "@/components/home/PromoStrip";
import { PromoTilePair } from "@/components/home/PromoTilePair";
import { TrendingSection } from "@/components/home/TrendingSection";
import { TrustRow } from "@/components/home/TrustRow";

export default async function HomePage() {
  const [homeData, categories, trendingResult, newArrivalsResult] =
    await Promise.all([
      getHomeConfig(),
      getCategories(),
      getProducts({ limit: 8 }),
      getProducts({ category: "new-arrivals", limit: 8 }),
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
      <NewArrivalsCarousel products={newArrivalsResult.items} />
      <TrustRow />
    </main>
  );
}
