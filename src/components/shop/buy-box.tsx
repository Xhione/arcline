"use client";

import { useState } from "react";
import { cart } from "@/lib/cart";
import { careCents, MAX_QTY, money, parseVariants, unitPrice, type Category } from "@/lib/pricing";
import { SkewButton } from "@/components/ui";

type P = { id: string; slug: string; name: string; image: string; category: Category; priceCents: number; compareCents: number | null; variantLabel: string; variants: string[]; stock: number };

export function BuyBox({ product }: { product: P }) {
  const variants = parseVariants(product.variants);
  const [variant, setVariant] = useState(variants[0]?.name ?? "");
  const [care, setCare] = useState(false);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const unit = unitPrice(product, variant) ?? product.priceCents;
  const careMonthly = careCents(unit);
  const soldOut = product.stock <= 0;
  const isBase = variant === (variants[0]?.name ?? "");

  return (
    <div className="space-y-6">
      <div className="flex items-baseline gap-3">
        <span className="font-display text-5xl font-extrabold">{money(unit * qty)}</span>
        {product.compareCents && isBase && <s className="font-mono text-frost-soft">{money(product.compareCents * qty)}</s>}
      </div>

      {variants.length > 0 && (
        <fieldset>
          <legend className="mb-2 font-mono text-[10px] tracking-[0.2em] text-frost-soft uppercase">{product.variantLabel || "Option"}</legend>
          <div className="flex flex-wrap gap-2">
            {variants.map((v) => (
              <label key={v.name} className={`cursor-pointer -skew-x-[14deg] border px-4 py-2.5 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-aqua ${variant === v.name ? "border-aqua bg-volt/15 text-frost" : "border-line text-frost/75 hover:border-frost/50"}`}>
                <input type="radio" className="sr-only" checked={variant === v.name} onChange={() => setVariant(v.name)} name="variant" />
                <span className="block skew-x-[14deg] text-sm">
                  {v.name}
                  {v.extraCents > 0 && <span className="ml-1.5 font-mono text-xs text-frost-soft">+{money(v.extraCents)}</span>}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <label className={`flex cursor-pointer items-start gap-4 border p-4 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-aqua ${care ? "border-aqua bg-volt/10" : "border-line hover:border-frost/40"}`}>
        <input type="checkbox" className="sr-only" checked={care} onChange={(e) => setCare(e.target.checked)} />
        <span aria-hidden className={`mt-0.5 grid size-5 shrink-0 -skew-x-[14deg] place-items-center border ${care ? "border-aqua bg-aqua text-night" : "border-frost/40"}`}>
          <span className="skew-x-[14deg] text-xs font-bold">{care ? "✓" : ""}</span>
        </span>
        <span className="flex-1">
          <span className="flex flex-wrap items-baseline justify-between gap-2">
            <b className="font-display text-lg">Add Arcline Care</b>
            <span className="font-mono text-sm text-aqua">{money(careMonthly)}/month</span>
          </span>
          <span className="mt-1 block text-sm text-frost-soft">Accidental damage cover and a replacement within 48 hours. Monthly subscription, cancel any time.</span>
        </span>
      </label>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <div className="flex h-14 -skew-x-[14deg] items-center border border-line">
          <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-full w-11 skew-x-[14deg]" aria-label="Fewer">−</button>
          <span className="w-8 skew-x-[14deg] text-center font-mono" aria-live="polite">{qty}</span>
          <button onClick={() => setQty((q) => Math.min(MAX_QTY, Math.min(product.stock || 1, q + 1)))} className="h-full w-11 skew-x-[14deg]" aria-label="More">+</button>
        </div>
        <SkewButton
          size="lg"
          className="min-w-60 flex-1"
          disabled={soldOut}
          arrow={!soldOut}
          onClick={() => {
            cart.add({ productId: product.id, slug: product.slug, name: product.name, image: product.image, category: product.category, variant, plan: care ? "care" : "none", unitCents: unit, careCents: careMonthly, qty });
            setAdded(true);
            setTimeout(() => setAdded(false), 1600);
          }}
        >
          {soldOut ? "Sold out" : added ? "Added ✓" : "Add to cart"}
        </SkewButton>
      </div>
      <p className="font-mono text-[11px] tracking-wider text-frost-soft uppercase">
        {soldOut ? "Back in stock soon" : product.stock < 10 ? <span className="text-aqua">Only {product.stock} left</span> : "In stock"} · Ships tomorrow · 30-day returns
      </p>
    </div>
  );
}
