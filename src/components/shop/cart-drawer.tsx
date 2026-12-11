"use client";

import Link from "next/link";
import { useEffect, useTransition, useState } from "react";
import { startCheckout } from "@/app/(shop)/checkout/actions";
import { cart, useCart } from "@/lib/cart";
import Image from "next/image";
import { ShoppingBag } from "lucide-react";
import { CATEGORY_LABEL, FREE_SHIPPING_CENTS, money } from "@/lib/pricing";
import { SkewButton, Kicker } from "@/components/ui";

export function CartDrawer() {
  const c = useCart();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");

  useEffect(() => {
    if (!c.open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && cart.close();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [c.open]);

  function checkout() {
    setError("");
    start(async () => {
      const res = await startCheckout(c.items.map((i) => ({ productId: i.productId, variant: i.variant, plan: i.plan, qty: i.qty })));
      if (res?.error) setError(res.error);
    });
  }

  const progress = Math.min(100, ((FREE_SHIPPING_CENTS - c.toFreeShipping) / FREE_SHIPPING_CENTS) * 100);

  return (
    <div className={`fixed inset-0 z-50 ${c.open ? "" : "pointer-events-none"}`} aria-hidden={!c.open}>
      <div onClick={cart.close} className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${c.open ? "opacity-100" : "opacity-0"}`} />
      <aside
        role="dialog"
        aria-label="Cart"
        aria-modal="true"
        className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col border-l border-line bg-coal transition-transform duration-500 ease-[var(--ease-soft)] ${c.open ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <div>
            <Kicker>Your cart</Kicker>
            <p className="font-display text-2xl font-bold">{c.count ? `${c.count} item${c.count > 1 ? "s" : ""}` : "Empty"}</p>
          </div>
          <button onClick={cart.close} className="grid size-10 -skew-x-[14deg] place-items-center border border-line hover:border-frost/50" aria-label="Close cart">
            <span className="skew-x-[14deg]">✕</span>
          </button>
        </div>

        {c.items.length > 0 && (
          <div className="border-b border-line px-6 py-4">
            <p className="text-sm text-frost-soft">{c.toFreeShipping > 0 ? <>Add <b className="text-frost">{money(c.toFreeShipping)}</b> for free delivery</> : <span className="text-aqua">Free delivery unlocked</span>}</p>
            <div className="mt-2 h-1 bg-white/10">
              <div className="h-full bg-gradient-to-r from-volt to-aqua transition-all duration-500" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <ul className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          {c.items.length === 0 && (
            <li className="flex flex-col items-center py-12 text-center">
              <span className="grid size-16 -skew-x-[12deg] place-items-center border border-line bg-soot">
                <ShoppingBag className="size-6 skew-x-[12deg] text-frost-soft" />
              </span>
              <p className="mt-6 font-display text-2xl font-bold">Your cart is empty</p>
              <p className="mt-2 max-w-xs text-sm text-frost-soft">Start with a category, or tell the AI your budget and get a whole desk in one go.</p>
              <div className="mt-6 flex flex-wrap justify-center gap-2">
                {(["HEADPHONES", "KEYBOARDS", "MICE", "MONITORS"] as const).map((cat) => (
                  <Link key={cat} href={`/shop?category=${cat}`} onClick={cart.close} className="-skew-x-[12deg] border border-line px-3 py-1.5 transition hover:border-aqua/60">
                    <span className="block skew-x-[12deg] font-mono text-[11px] tracking-wider uppercase">{CATEGORY_LABEL[cat]}</span>
                  </Link>
                ))}
              </div>
              <Link href="/setup" onClick={cart.close} className="mt-6 font-mono text-[11px] tracking-[0.2em] text-aqua uppercase hover:underline">
                ✦ Build my setup with AI →
              </Link>
            </li>
          )}
          {c.items.map((i) => {
            const k = cart.keyOf(i);
            return (
              <li key={k} className="flex gap-4 border border-line bg-soot/60 p-3">
                <div className="relative size-20 shrink-0 overflow-hidden bg-night"><Image src={i.image} alt="" fill sizes="80px" className="object-cover" /></div>
                <div className="min-w-0 flex-1">
                  <Link href={`/shop/${i.slug}`} onClick={cart.close} className="font-display text-lg leading-tight font-bold hover:text-aqua">
                    {i.name}
                  </Link>
                  <p className="mt-0.5 font-mono text-[10px] tracking-wider text-frost-soft uppercase">
                    {i.variant || "Standard"}
                    {i.plan === "care" && <span className="text-aqua"> · Care {money(i.careCents)}/mo</span>}
                  </p>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center border border-line">
                      <button onClick={() => cart.setQty(k, i.qty - 1)} className="size-8 hover:bg-white/5" aria-label={`Fewer ${i.name}`}>
                        −
                      </button>
                      <span className="w-7 text-center font-mono text-sm">{i.qty}</span>
                      <button onClick={() => cart.setQty(k, i.qty + 1)} className="size-8 hover:bg-white/5" aria-label={`More ${i.name}`}>
                        +
                      </button>
                    </div>
                    <span className="font-mono text-sm">{money(i.unitCents * i.qty)}</span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {c.items.length > 0 && (
          <div className="space-y-3 border-t border-line px-6 py-5">
            <Row label="Subtotal" value={money(c.subtotal - c.care)} />
            {c.care > 0 && <Row label="Arcline Care, first month" value={money(c.care)} />}
            <Row label="Delivery" value={c.shipping ? money(c.shipping) : "Free"} />
            <Row label="Total" value={money(c.total)} big />
            {error && (
              <p role="alert" className="text-sm text-volt">
                {error}
              </p>
            )}
            <SkewButton onClick={checkout} disabled={pending} size="lg" className="w-full" arrow>
              {pending ? "Opening checkout…" : "Checkout"}
            </SkewButton>
            <p className="text-center font-mono text-[10px] tracking-wider text-frost-soft uppercase">Secure payment by Stripe · Test mode</p>
          </div>
        )}
      </aside>
    </div>
  );
}

function Row({ label, value, big = false }: { label: string; value: string; big?: boolean }) {
  return (
    <div className={`flex justify-between ${big ? "border-t border-line pt-3 font-display text-xl font-bold" : "text-sm text-frost-soft"}`}>
      <span>{label}</span>
      <span className={big ? "" : "font-mono text-frost"}>{value}</span>
    </div>
  );
}
