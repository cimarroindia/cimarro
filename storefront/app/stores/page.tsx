import { getStores } from "@/lib/api/banners";
import { StoresClient } from "@/components/shared/StoresClient";

export default async function StoresPage() {
  const stores = await getStores();
  return <StoresClient stores={stores} />;
}
