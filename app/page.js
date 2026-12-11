import Storefront from "./components/Storefront";
import { prisma } from "../lib/prisma";
import { getInitialStorefrontData } from "../lib/storefront-data.mjs";

export const dynamic = "force-dynamic";

export default async function Home() {
  const initialData = await getInitialStorefrontData(prisma);
  return (
    <Storefront
      initialHeroSettings={initialData.heroSettings}
      initialCategories={initialData.categories}
      initialProducts={initialData.products}
    />
  );
}
