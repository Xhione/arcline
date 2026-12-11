import Image from "next/image";
import Link from "next/link";
import { QuickAdd } from "@/components/shop/add-to-cart";
import { CATEGORY_LABEL, money, parseVariants } from "@/lib/pricing";
import type { Product } from "@/lib/products";

const CUT = "[clip-path:polygon(22px_0,100%_0,100%_calc(100%-22px),calc(100%-22px)_100%,0_100%,0_22px)]";

/** Chamfered card with a real photo. Tilts a little and lights up under the cursor (see Effects). */
export function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const off = product.compareCents ? Math.round((1 - product.priceCents / product.compareCents) * 100) : 0;
  return (
    <div data-tilt className="h-full">
      <div className={`group relative flex h-full flex-col bg-line p-px transition hover:bg-gradient-to-br hover:from-volt hover:to-aqua ${CUT}`}>
        <div data-spot className={`relative flex h-full flex-col bg-coal ${CUT}`}>
          <div className="relative aspect-[4/3.4] overflow-hidden bg-night">
            <Image
              src={product.image}
              alt={product.imageAlt || product.name}
              fill
              priority={priority}
              sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 100vw"
              className="object-cover transition-transform duration-700 ease-[var(--ease-soft)] group-hover:scale-[1.04]"
            />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-coal via-transparent to-transparent" />
            <span className="absolute top-3 left-6 bg-night/70 px-2 py-0.5 font-mono text-[9px] tracking-[0.2em] text-frost-soft uppercase backdrop-blur">{CATEGORY_LABEL[product.category]}</span>
            {off > 0 && <span className="absolute top-3 right-4 -skew-x-[14deg] bg-aqua px-2 py-0.5 font-mono text-[10px] font-bold text-night">−{off}%</span>}
          </div>
          <div className="relative z-[2] flex flex-1 flex-col gap-3 px-5 pt-1 pb-5">
            <div>
              <h3 className="font-display text-xl leading-tight font-bold group-hover:text-aqua">
                <Link href={`/shop/${product.slug}`} className="after:absolute after:inset-0">
                  {product.name}
                </Link>
              </h3>
              <p className="mt-1 line-clamp-1 text-sm text-frost-soft">{product.highlights.slice(0, 2).join(" · ")}</p>
            </div>
            <div className="mt-auto flex items-end justify-between">
              <p className="font-mono leading-tight">
                <span className={`block text-[10px] tracking-[0.18em] text-frost-soft uppercase ${parseVariants(product.variants).some((v) => v.extraCents > 0) ? "" : "invisible"}`}>from</span>
                <span className="text-lg">{money(product.priceCents)}</span>
                {product.compareCents && <s className="ml-2 text-xs text-frost-soft">{money(product.compareCents)}</s>}
              </p>
              <QuickAdd product={product} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
