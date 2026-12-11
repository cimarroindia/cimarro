import { getStores } from "@/lib/api/banners";
import { getProducts } from "@/lib/api/products";
import { getReels } from "@/lib/api/reels";
import { getSiteSettings } from "@/lib/api/settings";
import { ReelsFeedClient } from "@/components/shared/ReelsFeedClient";

export const dynamic = "force-dynamic";

export default async function StoresPage() {
  const [reels, productResult, stores, settings] = await Promise.all([
    getReels(),
    getProducts({ limit: 100 }),
    getStores(),
    getSiteSettings(),
  ]);

  return (
    <ReelsFeedClient
      reels={reels}
      products={productResult.items}
      stores={stores}
      showRetailStores={settings.showRetailStores}
    />
  );
}
