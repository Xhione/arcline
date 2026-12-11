"use client";

import { useState } from "react";
import { cart } from "@/lib/cart";
import { careCents, parseVariants, unitPrice, type Category } from "@/lib/pricing";

type P = { id: string; slug: string; name: string; image: string; category: Category; priceCents: number; variants: string[]; stock: number };

/** One-tap add with the first variant and no Care plan (used on product cards). */
export function QuickAdd({ product }: { product: P }) {
  const [done, setDone] = useState(false);
  if (product.stock <= 0) return <span className="font-mono text-[10px] tracking-widest text-frost-soft uppercase">Sold out</span>;
  const variant = parseVariants(product.variants)[0]?.name ?? "";
  const unit = unitPrice(product, variant)!;
  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        cart.add({ productId: product.id, slug: product.slug, name: product.name, image: product.image, category: product.category, variant, plan: "none", unitCents: unit, careCents: careCents(unit), qty: 1 });
        setDone(true);
        setTimeout(() => setDone(false), 1400);
      }}
      data-magnetic
      className="relative z-10 grid size-10 -skew-x-[14deg] place-items-center border border-line bg-night/40 transition hover:border-aqua hover:bg-volt hover:text-night"
      aria-label={`Add ${product.name} to cart`}
    >
      <span className="skew-x-[14deg] text-lg leading-none">{done ? "✓" : "+"}</span>
    </button>
  );
}
