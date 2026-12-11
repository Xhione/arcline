import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import type { Category } from "@/lib/pricing";

// The catalogue is read through a cache that admin edits and paid orders (stock) clear.
export const PRODUCTS_TAG = "products";

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: Category;
  tagline: string;
  description: string;
  highlights: string[];
  specs: string[];
  tags: string[];
  image: string;
  imageAlt: string;
  variantLabel: string;
  variants: string[];
  priceCents: number;
  compareCents: number | null;
  stock: number;
  featured: boolean;
};

export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag(PRODUCTS_TAG);
  cacheLife("max");
  return db.product.findMany({
    where: { published: true },
    orderBy: [{ position: "asc" }, { createdAt: "desc" }],
    omit: { published: true, position: true, createdAt: true, updatedAt: true },
  });
}

export async function getProduct(slug: string) {
  const all = await getProducts();
  const product = all.find((p) => p.slug === slug);
  if (!product) return null;
  // Related: things that go with it (other categories sharing a tag) before more of the same.
  const shared = (p: Product) => p.tags.filter((t) => product.tags.includes(t)).length;
  const related = all
    .filter((p) => p.id !== product.id)
    .sort((a, b) => Number(a.category === product.category) - Number(b.category === product.category) || shared(b) - shared(a))
    .slice(0, 4);
  return { product, related };
}
