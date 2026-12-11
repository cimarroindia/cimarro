import { getProducts } from "@/lib/api/products";
import { BagClient } from "@/components/cart/BagClient";

export default async function BagPage() {
  const bestsellers = await getProducts({ category: "bestsellers", limit: 6 });
  return <BagClient suggestedProducts={bestsellers.items} />;
}
