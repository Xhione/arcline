import type { Metadata } from "next";
import { Suspense } from "react";
import { getProducts } from "@/lib/products";
import { CATEGORIES, CATEGORY_LABEL, type Category } from "@/lib/pricing";
import { PREFS, TAG_LABEL, USES } from "@/lib/tags";
import { ProductCard } from "@/components/shop/product-card";
import { Chip } from "@/components/shop/chip";
import { SortSelect } from "@/components/shop/sort-select";
import { Kicker, SkewLink } from "@/components/ui";

export const metadata: Metadata = {
  title: "Shop",
  description: "Headphones, keyboards, mice, monitors, laptops and desktops. Next-day dispatch from Berlin.",
  alternates: { canonical: "/shop" },
};

const PRICES = {
  "0-150": { label: "Under €150", min: 0, max: 15000 },
  "150-500": { label: "€150–500", min: 15000, max: 50000 },
  "500-1500": { label: "€500–1,500", min: 50000, max: 150000 },
  "1500+": { label: "€1,500+", min: 150000, max: Infinity },
} as const;
type PriceKey = keyof typeof PRICES;

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");
const KEYS = ["category", "use", "feature", "price", "q", "sort"];

function href(sp: SP, key: string, value: string | null) {
  const p = new URLSearchParams();
  for (const k of KEYS) {
    const v = k === key ? value : one(sp[k]);
    if (v) p.set(k, v);
  }
  const s = p.toString();
  return s ? `/shop?${s}` : "/shop";
}

const Label = ({ children }: { children: React.ReactNode }) => <span className="w-20 font-mono text-[10px] tracking-[0.2em] text-frost-soft uppercase">{children}</span>;

async function Catalogue({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const all = await getProducts();
  const category = (CATEGORIES as string[]).includes(one(sp.category)) ? (one(sp.category) as Category) : null;
  const use = (USES as readonly string[]).includes(one(sp.use)) ? one(sp.use) : null;
  const feature = (PREFS as readonly string[]).includes(one(sp.feature)) ? one(sp.feature) : null;
  const price = one(sp.price) in PRICES ? (one(sp.price) as PriceKey) : null;
  const q = one(sp.q).trim().toLowerCase().slice(0, 60);
  const sort = one(sp.sort) || "featured";

  let list = all.filter(
    (p) =>
      (!category || p.category === category) &&
      (!use || p.tags.includes(use)) &&
      (!feature || p.tags.includes(feature)) &&
      (!price || (p.priceCents >= PRICES[price].min && p.priceCents < PRICES[price].max)) &&
      (!q || [p.name, p.tagline, CATEGORY_LABEL[p.category], ...p.highlights, ...p.specs, ...p.tags].join(" ").toLowerCase().includes(q)),
  );
  if (sort === "price-asc") list = [...list].sort((a, b) => a.priceCents - b.priceCents);
  if (sort === "price-desc") list = [...list].sort((a, b) => b.priceCents - a.priceCents);
  if (sort === "deals") list = [...list].sort((a, b) => (b.compareCents ? b.compareCents - b.priceCents : 0) - (a.compareCents ? a.compareCents - a.priceCents : 0));
  // Sold-out items go last in any order.
  list = [...list].sort((a, b) => Number(a.stock <= 0) - Number(b.stock <= 0));

  return (
    <>
      <div className="space-y-4 border-y border-line py-5">
        <div className="-mx-5 flex items-center gap-2 overflow-x-auto px-5 py-0.5 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 [&>*]:shrink-0">
          <Label>Type</Label>
          <Chip href={href(sp, "category", null)} active={!category}>All</Chip>
          {CATEGORIES.map((c) => (
            <Chip key={c} href={href(sp, "category", c)} active={category === c}>{CATEGORY_LABEL[c]}</Chip>
          ))}
        </div>
        <div className="-mx-5 flex items-center gap-2 overflow-x-auto px-5 py-0.5 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 [&>*]:shrink-0">
          <Label>For</Label>
          <Chip href={href(sp, "use", null)} active={!use}>Anything</Chip>
          {USES.map((u) => (
            <Chip key={u} href={href(sp, "use", use === u ? null : u)} active={use === u}>{TAG_LABEL[u]}</Chip>
          ))}
        </div>
        <div className="-mx-5 flex items-center gap-2 overflow-x-auto px-5 py-0.5 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 [&>*]:shrink-0">
          <Label>Must be</Label>
          <Chip href={href(sp, "feature", null)} active={!feature}>Any</Chip>
          {PREFS.map((f) => (
            <Chip key={f} href={href(sp, "feature", feature === f ? null : f)} active={feature === f}>{TAG_LABEL[f]}</Chip>
          ))}
        </div>
        <div className="-mx-5 flex items-center gap-2 overflow-x-auto px-5 py-0.5 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 [&>*]:shrink-0">
          <Label>Price</Label>
          <Chip href={href(sp, "price", null)} active={!price}>Any</Chip>
          {(Object.keys(PRICES) as PriceKey[]).map((k) => (
            <Chip key={k} href={href(sp, "price", price === k ? null : k)} active={price === k}>{PRICES[k].label}</Chip>
          ))}
        </div>
      </div>

      <div className="my-8 flex flex-wrap items-center justify-between gap-4">
        <form action="/shop" className="flex h-11 w-full max-w-sm -skew-x-[14deg] items-center border border-line focus-within:border-aqua">
          {category && <input type="hidden" name="category" value={category} />}
          <input name="q" defaultValue={q} placeholder="Search: ANC, 240 Hz, hot-swap…" aria-label="Search products" className="h-full w-full skew-x-[14deg] bg-transparent px-5 text-sm outline-none placeholder:text-frost-soft" />
        </form>
        <div className="flex items-center gap-5">
          <span className="font-mono text-[11px] tracking-[0.14em] text-frost-soft uppercase" aria-live="polite">{list.length} products</span>
          <SortSelect value={sort} />
        </div>
      </div>

      {list.length ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {list.map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 4} />
          ))}
        </div>
      ) : (
        <div className="py-20 text-center">
          <p className="font-display text-3xl font-bold">Nothing matches all of that.</p>
          <p className="mt-2 text-frost-soft">Remove a filter, or tell the AI what you need.</p>
          <div className="mt-8 flex justify-center gap-3">
            <SkewLink href="/shop" variant="ghost" arrow={false}>Clear filters</SkewLink>
            <SkewLink href="/setup">Ask the AI</SkewLink>
          </div>
        </div>
      )}
    </>
  );
}

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <main className="relative mx-auto max-w-[1400px] px-5 pt-28 pb-24 md:px-8">
      <Kicker>Shop · next-day dispatch</Kicker>
      <h1 className="mt-4 mb-10 font-display text-[clamp(48px,7vw,104px)] leading-[0.9] font-extrabold tracking-[-0.035em]">
        All gear<span className="text-aqua">.</span>
      </h1>
      <Suspense fallback={<div className="h-96 animate-pulse bg-white/[0.03]" />}>
        <Catalogue searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
