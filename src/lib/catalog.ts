import { demoProducts } from "@/lib/demo-products";
import { getPool } from "@/lib/db";
import type { Product } from "@/lib/types";

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  price_cents: number;
  image_url: string;
  image_alt: string;
  featured: boolean;
};

export async function getCatalog(): Promise<{
  products: Product[];
  isDemo: boolean;
}> {
  if (!process.env.DATABASE_URL) {
    return { products: demoProducts, isDemo: true };
  }

  const result = await getPool().query<ProductRow>(
    `SELECT id, slug, name, category, description, price_cents, image_url, image_alt, featured
     FROM products
     WHERE active = TRUE
     ORDER BY featured DESC, category ASC, name ASC`,
  );

  return {
    products: result.rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      name: row.name,
      category: row.category,
      description: row.description,
      priceCents: row.price_cents,
      imageUrl: row.image_url,
      imageAlt: row.image_alt,
      featured: row.featured,
    })),
    isDemo: false,
  };
}
