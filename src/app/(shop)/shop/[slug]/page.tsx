import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getProduct, getProducts } from "@/lib/products";
import { CATEGORY_LABEL, parseSpecs } from "@/lib/pricing";
import { TAG_LABEL, isTag } from "@/lib/tags";
import { BuyBox } from "@/components/shop/buy-box";
import { ProductCard } from "@/components/shop/product-card";
import { Reveal } from "@/components/reveal";
import { Kicker, SkewLink } from "@/components/ui";

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const found = await getProduct((await params).slug);
  if (!found) return {};
  const { product: p } = found;
  return {
    title: `${p.name} — ${CATEGORY_LABEL[p.category]}`,
    description: `${p.tagline} ${p.highlights.join(", ")}.`,
    alternates: { canonical: `/shop/${p.slug}` },
    openGraph: { images: [{ url: p.image }] },
  };
}

async function ProductView({ params }: PageProps<"/shop/[slug]">) {
  const found = await getProduct((await params).slug);
  if (!found) notFound();
  const { product: p, related } = found;
  const specs = parseSpecs(p.specs);
  const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    image: p.image,
    description: p.description,
    brand: { "@type": "Brand", name: "Arcline" },
    category: CATEGORY_LABEL[p.category],
    offers: {
      "@type": "Offer",
      price: (p.priceCents / 100).toFixed(2),
      priceCurrency: "EUR",
      availability: p.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${site}/shop/${p.slug}`,
    },
  };

  return (
    <main className="relative pt-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="relative overflow-hidden">
        <div aria-hidden className="grid-bg pointer-events-none absolute inset-0" />
        <div className="relative mx-auto grid max-w-[1400px] gap-12 px-5 py-12 md:px-8 lg:grid-cols-[1.1fr_1fr] lg:items-start">
          <div data-tilt className="lg:sticky lg:top-24">
            <div data-spot className="relative aspect-[4/3.6] overflow-hidden border border-line bg-night [clip-path:polygon(28px_0,100%_0,100%_calc(100%-28px),calc(100%-28px)_100%,0_100%,0_28px)]">
              <Image src={p.image} alt={p.imageAlt || p.name} fill priority sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-night/70 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-6 z-[2] flex flex-wrap gap-2">
                {p.tags.filter(isTag).map((t) => (
                  <Link key={t} href={`/shop?${["gaming", "work", "creative", "streaming"].includes(t) ? "use" : "feature"}=${t}`} className="-skew-x-[14deg] bg-night/70 px-2.5 py-1 backdrop-blur transition hover:bg-volt/40">
                    <span className="block skew-x-[14deg] font-mono text-[10px] tracking-[0.15em] uppercase">{TAG_LABEL[t]}</span>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div>
            <nav aria-label="Breadcrumb" className="font-mono text-[11px] tracking-[0.18em] text-frost-soft uppercase">
              <Link href="/shop" className="hover:text-aqua">Shop</Link> / <Link href={`/shop?category=${p.category}`} className="hover:text-aqua">{CATEGORY_LABEL[p.category]}</Link>
            </nav>
            <h1 className="mt-4 font-display text-[clamp(44px,5.2vw,80px)] leading-[0.92] font-extrabold tracking-[-0.03em]">{p.name}</h1>
            <p className="mt-3 text-xl text-frost-soft">{p.tagline}</p>
            <ul className="mt-6 grid gap-2 sm:grid-cols-2">
              {p.highlights.map((h) => (
                <li key={h} className="flex items-center gap-2.5 border border-line bg-white/[0.02] px-3 py-2.5 text-sm">
                  <span aria-hidden className="h-3 w-1 -skew-x-[20deg] bg-gradient-to-b from-volt to-aqua" />
                  {h}
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <BuyBox product={p} />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1400px] gap-12 px-5 py-20 md:px-8 lg:grid-cols-[1fr_1.2fr]">
        <Reveal>
          <Kicker>Why we stock it</Kicker>
          <p className="mt-6 text-lg leading-relaxed text-frost/90">{p.description}</p>
          <p className="mt-8 text-frost-soft">Not sure it fits the rest of your desk?</p>
          <div className="mt-3"><SkewLink href="/setup" variant="ghost" size="sm">Ask the setup builder</SkewLink></div>
        </Reveal>
        <Reveal delay={80}>
          <Kicker>Specifications</Kicker>
          <dl className="mt-6 divide-y divide-line border-y border-line">
            {specs.map((s) => (
              <div key={s.label} className="grid grid-cols-[9rem_1fr] gap-4 py-3.5">
                <dt className="font-mono text-[11px] tracking-[0.16em] text-frost-soft uppercase">{s.label}</dt>
                <dd>{s.value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      {related.length > 0 && (
        <section className="mx-auto max-w-[1400px] px-5 pb-24 md:px-8">
          <h2 className="mb-6 font-display text-3xl font-bold">Goes well with</h2>
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {related.map((r) => (
              <ProductCard key={r.id} product={r} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export default function ProductPage(props: PageProps<"/shop/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto min-h-[90vh] max-w-[1400px] px-5 pt-28 md:px-8"><div className="h-[70vh] animate-pulse bg-white/[0.03]" /></div>}>
      <ProductView {...props} />
    </Suspense>
  );
}
