import { Storefront } from "@/components/storefront";
import { getCatalog } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { products, isDemo } = await getCatalog();
  return <Storefront products={products} isDemo={isDemo} />;
}
