import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { HeroStage } from "@/components/shop/hero-stage";
import { Kicker, SkewLink } from "@/components/ui";
import { money } from "@/lib/pricing";

export type HeroProduct = { slug: string; name: string; highlights: string[]; priceCents: number; compareCents: number | null };

const css = (v: Record<string, string>) => v as React.CSSProperties;

export function Hero({ product, count }: { product: HeroProduct | null; count: number }) {
  return (
    <section className="relative overflow-hidden pt-16">
      <div aria-hidden className="grid-bg pointer-events-none absolute inset-0" />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(45%_55%_at_70%_48%,rgb(124_92_255/0.22),transparent_70%),radial-gradient(30%_35%_at_82%_70%,rgb(46_230_208/0.12),transparent_70%)]" />

      <div className="relative mx-auto grid min-h-[calc(100svh-4rem)] max-w-[1400px] items-center gap-6 px-5 py-12 md:px-8 lg:grid-cols-[1fr_1.15fr]">
        <div className="relative z-10">
          <Kicker className="rise-in">Audio · Peripherals · PCs — {count} products in stock</Kicker>
          <h1 className="rise-in mt-6 font-display text-[clamp(50px,6.4vw,100px)] leading-[0.9] font-extrabold tracking-[-0.035em]" style={css({ "--d": "80ms" })}>
            Gear that
            <br />
            <span className="bg-gradient-to-r from-volt via-[#a48bff] to-aqua bg-clip-text text-transparent">keeps up.</span>
          </h1>
          <p className="rise-in mt-7 max-w-md text-lg text-frost-soft" style={css({ "--d": "200ms" })}>
            Headphones, keyboards, monitors and PCs we would put on our own desks. Tell the AI what you do and your budget, and it builds the setup for you.
          </p>
          <div className="rise-in mt-10 flex flex-wrap items-center gap-4" style={css({ "--d": "320ms" })}>
            <SkewLink href="/shop" size="lg">Shop gear</SkewLink>
            <SkewLink href="/setup" size="lg" variant="ghost">Build my setup · AI</SkewLink>
          </div>
          <dl className="rise-in mt-12 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-6" style={css({ "--d": "420ms" })}>
            {[
              ["Next day", "dispatch"],
              ["30 days", "free returns"],
              ["2–3 yrs", "warranty"],
            ].map(([a, b]) => (
              <div key={b}>
                <dt className="font-display text-xl font-bold">{a}</dt>
                <dd className="font-mono text-[10px] tracking-[0.18em] text-frost-soft uppercase">{b}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* stage */}
        <div className="relative">
          <HeroStage chips={product?.highlights.slice(0, 2) ?? []} />
          {product && (
            <div className="rise-in relative z-10 -mt-[6%] flex justify-center" style={css({ "--d": "450ms" })}>
            <Link
              href={`/shop/${product.slug}`}
              className="group flex -skew-x-[12deg] items-center gap-5 border border-line bg-night/70 px-5 py-3 backdrop-blur transition hover:border-aqua/60"
            >
              <span className="flex skew-x-[12deg] items-center gap-5">
                <span>
                  <span className="block font-mono text-[10px] tracking-[0.2em] text-aqua uppercase">On the stage</span>
                  <span className="font-display text-lg font-bold">{product.name}</span>
                </span>
                <span className="flex items-baseline gap-2 font-display text-lg font-bold">
                  {money(product.priceCents)}
                  {product.compareCents && <s className="font-mono text-xs font-normal text-frost-soft">{money(product.compareCents)}</s>}
                </span>
                <ArrowUpRight className="size-4 text-frost-soft transition group-hover:text-aqua" />
              </span>
            </Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
