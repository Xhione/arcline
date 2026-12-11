import Image from "next/image";
import { Gamepad2, MonitorCheck, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { getProducts } from "@/lib/products";
import { CATEGORIES, CATEGORY_LABEL, careCents, money } from "@/lib/pricing";
import { Hero } from "@/components/shop/hero";
import { ProductCard } from "@/components/shop/product-card";
import { Countdown } from "@/components/shop/countdown";
import { CategoryIcon } from "@/components/shop/art";
import { Reveal } from "@/components/reveal";
import { Kicker, SkewLink } from "@/components/ui";

const unsplash = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1400&q=80`;

const USE_TILES = [
  { use: "gaming", title: "Gaming", line: "High refresh, low latency, no excuses.", img: unsplash("1616588589676-62b3bd4ff6d2"), alt: "Gaming desk with neon lights and a monitor" },
  { use: "work", title: "Work & study", line: "Quiet keys, big screens, all-day comfort.", img: unsplash("1679666600450-827f3486b4b3"), alt: "Desk with two monitors and a keyboard" },
  { use: "creative", title: "Creative work", line: "Accurate colour and power for the timeline.", img: unsplash("1764588037043-0fcea37695b6"), alt: "Minimal desk with a computer and decor" },
  { use: "streaming", title: "Streaming", line: "Sound like a studio from your bedroom.", img: unsplash("1511671782779-c97d3d27a1d4"), alt: "Condenser microphone with soft lights behind" },
];

const PROMISES = [
  { n: "01", title: "Used before it is listed", text: "Every product spends two weeks on someone's desk here. If we would not keep it, we do not sell it." },
  { n: "02", title: "Out the door tomorrow", text: "Order by 16:00 and it ships the same day from Berlin. Tracking in your inbox." },
  { n: "03", title: "30 days to change your mind", text: "Free returns, even if the box is open and the keyboard has been typed on." },
  { n: "04", title: "People, not tickets", text: "Questions go to the same five people who test the gear. Replies within a working day." },
];

export default async function HomePage() {
  const products = await getProducts();
  const hero = products.find((p) => p.category === "HEADPHONES" && p.featured) ?? products.find((p) => p.category === "HEADPHONES") ?? null;
  const deal = products.filter((p) => p.compareCents && p.compareCents > p.priceCents && p.stock > 0 && p.id !== hero?.id).sort((a, b) => b.compareCents! - b.priceCents - (a.compareCents! - a.priceCents))[0];
  const others = products.filter((p) => p.id !== deal?.id && p.id !== hero?.id && p.stock > 0);
  const trending = [...others.filter((p) => p.featured), ...others.filter((p) => !p.featured)].slice(0, 4);
  const counts = Object.fromEntries(CATEGORIES.map((c) => [c, products.filter((p) => p.category === c).length]));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: "Arcline",
    description: "Headphones, keyboards, monitors and PCs. Demo store.",
    address: { "@type": "PostalAddress", streetAddress: "Torstraße 140", addressLocality: "Berlin", addressCountry: "DE" },
    email: "hello@arcline.example",
  };

  return (
    <main className="relative">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Hero product={hero && { slug: hero.slug, name: hero.name, highlights: hero.highlights, priceCents: hero.priceCents, compareCents: hero.compareCents }} count={products.filter((p) => p.stock > 0).length} />

      {/* ---------- category rail ---------- */}
      <section aria-label="Categories" className="relative z-10 mx-auto mt-4 max-w-[1400px] px-7 md:px-10">
        <div className="grid grid-cols-4 gap-2.5 lg:grid-cols-8 lg:gap-3">
          {CATEGORIES.map((c) => (
            <Link key={c} href={`/shop?category=${c}`} data-magnetic className="group -skew-x-[10deg] border border-line bg-soot/60 px-2 py-4 transition hover:border-aqua/60 hover:bg-ash/60 md:py-5">
              <span className="flex skew-x-[10deg] flex-col items-center gap-2">
                <CategoryIcon kind={c} className="size-6 text-frost-soft transition group-hover:text-aqua" />
                <span className="text-center text-[12px] leading-tight md:text-[13px]">{CATEGORY_LABEL[c]}</span>
                <span className="font-mono text-[9px] tracking-widest text-frost-soft/70">{counts[c]} items</span>
              </span>
            </Link>
          ))}
          <Link href="/setup" data-magnetic className="group -skew-x-[10deg] border border-aqua/50 bg-gradient-to-br from-volt/25 to-aqua/10 px-2 py-4 transition hover:border-aqua md:py-5">
            <span className="flex skew-x-[10deg] flex-col items-center gap-2">
              <CategoryIcon kind="AI" className="size-6 text-aqua" />
              <span className="text-center text-[12px] leading-tight md:text-[13px]">Setup builder</span>
              <span className="font-mono text-[9px] tracking-widest text-aqua">AI</span>
            </span>
          </Link>
        </div>
      </section>

      {/* ---------- deal + trending ---------- */}
      <section className="mx-auto grid max-w-[1400px] gap-6 px-5 py-24 md:px-8 lg:grid-cols-[1fr_2fr]">
        {deal && (
          <Reveal className="h-full">
            <div data-spot className="relative flex h-full min-h-[520px] flex-col overflow-hidden border border-line bg-night p-7">
              <Image src={deal.image} alt={deal.imageAlt} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover opacity-55" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-b from-night via-night/60 to-night/30" />
              <div className="relative z-[2] flex h-full flex-col">
                <span className="w-fit -skew-x-[14deg] bg-aqua px-2 py-1"><span className="block skew-x-[14deg] font-mono text-[10px] font-bold tracking-widest text-night uppercase">Deal of the week</span></span>
                <h2 className="mt-5 font-display text-4xl leading-none font-extrabold">{deal.name}</h2>
                <p className="mt-2 text-frost-soft">{deal.tagline}</p>
                <div className="mt-5 flex items-baseline gap-3">
                  <span className="font-display text-4xl font-bold">{money(deal.priceCents)}</span>
                  <s className="font-mono text-frost-soft">{money(deal.compareCents!)}</s>
                  <span className="font-mono text-sm text-aqua">−{money(deal.compareCents! - deal.priceCents)}</span>
                </div>
                <div className="mt-4"><Countdown /></div>
                <div className="mt-auto pt-6">
                  <SkewLink href={`/shop/${deal.slug}`} variant="frost" size="sm">View deal</SkewLink>
                </div>
              </div>
            </div>
          </Reveal>
        )}
        <div>
          <div className="mb-5 flex items-end justify-between">
            <h2 className="font-display text-3xl font-bold">Staff picks</h2>
            <Link href="/shop" className="font-mono text-[11px] tracking-[0.2em] text-frost-soft uppercase hover:text-aqua">See all {products.length} →</Link>
          </div>
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            {trending.map((p, i) => (
              <Reveal key={p.id} delay={i * 70} className="h-full">
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- by use ---------- */}
      <section className="mx-auto max-w-[1400px] px-5 pb-24 md:px-8">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <Kicker>Shop by what you do</Kicker>
            <h2 className="mt-4 font-display text-[clamp(36px,4.4vw,64px)] leading-none font-extrabold tracking-tight">Start with the desk, not the spec sheet.</h2>
          </div>
        </Reveal>
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {USE_TILES.map((t, i) => (
            <Reveal key={t.use} delay={i * 80}>
              <Link href={`/shop?use=${t.use}`} data-tilt className="group block">
                <div data-spot className="relative aspect-[3/4] overflow-hidden border border-line bg-night [clip-path:polygon(0_0,100%_0,100%_calc(100%-26px),calc(100%-26px)_100%,0_100%)]">
                  <Image src={t.img} alt={t.alt} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover transition duration-700 ease-[var(--ease-soft)] group-hover:scale-105" />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-night via-night/30 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 z-[2] p-5">
                    <span className="font-mono text-[10px] tracking-[0.2em] text-aqua uppercase">0{i + 1}</span>
                    <h3 className="mt-1 font-display text-2xl font-bold">{t.title}</h3>
                    <p className="mt-1 text-sm text-frost-soft">{t.line}</p>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- AI setup builder band ---------- */}
      <section className="relative overflow-hidden border-y border-line bg-coal">
        <div aria-hidden className="grid-bg absolute inset-0" />
        <div className="relative mx-auto grid max-w-[1400px] gap-12 px-5 py-24 md:px-8 lg:grid-cols-[1fr_1.3fr] lg:items-center">
          <Reveal>
            <Kicker>AI setup builder</Kicker>
            <h2 className="mt-5 font-display text-[clamp(40px,5vw,72px)] leading-[0.95] font-extrabold tracking-tight">
              Your budget.
              <br />
              <span className="text-aqua">A whole desk.</span>
            </h2>
            <p className="mt-6 max-w-md text-lg text-frost-soft">Say what you do, what you already own and how much you want to spend. The AI reads our catalogue and puts together a setup that fits, with a reason for every piece.</p>
            <div className="mt-9"><SkewLink href="/setup" variant="frost" size="lg">Build my setup</SkewLink></div>
          </Reveal>
          <div className="grid gap-4 px-3 sm:grid-cols-3">
            {[
              { n: "01", t: "What you do", s: "Gaming, coding, editing, streaming…", Icon: Gamepad2 },
              { n: "02", t: "What you have", s: "Keep your monitor, replace the rest", Icon: MonitorCheck },
              { n: "03", t: "One cart", s: "Every piece explained, added in one click", Icon: ShoppingBag },
            ].map((x, i) => (
              <Reveal key={x.n} delay={i * 120} className={i === 1 ? "sm:translate-y-10" : ""}>
                <div className="group relative h-40 -skew-x-[12deg] sm:h-56 border border-frost/20 bg-gradient-to-b from-white/[0.05] to-transparent transition hover:border-aqua/70">
                  <div className="flex h-full skew-x-[12deg] flex-col justify-between py-5 pr-4 pl-9">
                    <div className="flex items-start justify-between">
                      <span className="grid size-11 place-items-center border border-aqua/40 bg-aqua/10 text-aqua transition group-hover:bg-aqua group-hover:text-night">
                        <x.Icon className="size-5" />
                      </span>
                      <span className="font-mono text-xs text-frost-soft">{x.n}</span>
                    </div>
                    <div className="-ml-5">
                      <p className="font-mono text-[13px] tracking-[0.18em] uppercase">{x.t}</p>
                      <p className="mt-2 text-sm text-frost-soft">{x.s}</p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- promises ---------- */}
      <section className="mx-auto max-w-[1400px] px-5 py-24 md:px-8">
        <Reveal>
          <Kicker>Why Arcline</Kicker>
          <h2 className="mt-4 font-display text-[clamp(36px,4.4vw,64px)] leading-none font-extrabold tracking-tight">A small shop with opinions.</h2>
        </Reveal>
        <ol className="mt-14 grid gap-px bg-line md:grid-cols-4">
          {PROMISES.map((s, i) => (
            <li key={s.n} className="bg-night">
              <Reveal delay={i * 90} className="group h-full p-7">
                <span className="font-mono text-5xl font-bold text-transparent [-webkit-text-stroke:1px_rgb(226_232_245/0.3)] transition group-hover:[-webkit-text-stroke:1px_#2ee6d0]">{s.n}</span>
                <h3 className="mt-8 font-display text-2xl font-bold">{s.title}</h3>
                <p className="mt-2 text-frost-soft">{s.text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------- Care plan ---------- */}
      <section id="care" className="mx-auto max-w-[1400px] scroll-mt-20 px-5 pb-28 md:px-8">
        <Reveal>
          <div className="relative overflow-hidden border border-aqua/30 bg-gradient-to-r from-volt/20 via-soot to-night px-7 py-14 md:px-14">
            <div aria-hidden className="absolute -top-24 -left-24 size-96 rounded-full bg-volt/30 blur-[100px]" />
            <div className="relative grid gap-10 md:grid-cols-[1.4fr_1fr] md:items-center">
              <div>
                <Kicker className="text-aqua">Arcline Care · monthly</Kicker>
                <h2 className="mt-4 font-display text-[clamp(36px,4.4vw,64px)] leading-none font-extrabold tracking-tight">Dropped it? We swap it.</h2>
                <p className="mt-5 max-w-lg text-lg text-frost-soft">Add Care to any device for accidental damage cover and an express replacement within 48 hours. Monthly, cancel whenever you like.</p>
              </div>
              <div className="flex flex-col items-start gap-4 md:items-end">
                <div className="flex flex-wrap gap-2">
                  {[
                    ["Mouse", 8900],
                    ["Headphones", 24900],
                    ["Laptop", 149900],
                  ].map(([label, c]) => (
                    <span key={label} className="-skew-x-[14deg] border border-line bg-night/40 px-3 py-2">
                      <span className="block skew-x-[14deg] font-mono text-[11px] tracking-wider uppercase">
                        <span className="text-frost-soft">{label}</span> {money(careCents(Number(c)))}/mo
                      </span>
                    </span>
                  ))}
                </div>
                <SkewLink href="/shop" size="lg">Shop with Care</SkewLink>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
