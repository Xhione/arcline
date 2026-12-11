"use client";

import { useActionState } from "react";
import { completeDemoOrder, type DemoState } from "@/app/(shop)/checkout/actions";
import { SkewButton } from "@/components/ui";

const field = "w-full border border-line bg-white/[0.03] px-4 py-3 outline-none transition focus:border-aqua aria-[invalid=true]:border-volt";
const label = "mb-1.5 block font-mono text-[10px] tracking-[0.2em] text-frost-soft uppercase";

export function DemoCheckoutForm({ orderId }: { orderId: string }) {
  const [state, action, pending] = useActionState<DemoState, FormData>(completeDemoOrder.bind(null, orderId), {});
  const e = state.errors ?? {};
  return (
    <form action={action} className="space-y-5">
      <label className="block">
        <span className={label}>Name</span>
        <input name="name" required autoComplete="name" defaultValue="Demo Customer" className={field} aria-invalid={!!e.name} />
        {e.name && <span className="mt-1 block text-sm text-volt">{e.name}</span>}
      </label>
      <label className="block">
        <span className={label}>Email</span>
        <input name="email" type="email" required autoComplete="email" defaultValue="demo.customer@example.com" className={field} aria-invalid={!!e.email} />
        {e.email && <span className="mt-1 block text-sm text-volt">{e.email}</span>}
      </label>
      <label className="block">
        <span className={label}>Delivery address</span>
        <textarea name="address" required rows={2} autoComplete="street-address" defaultValue="Wiener Str. 18, 10999 Berlin, DE" className={`${field} resize-none`} aria-invalid={!!e.address} />
        {e.address && <span className="mt-1 block text-sm text-volt">{e.address}</span>}
      </label>
      {e.form && <p role="alert" className="text-volt">{e.form}</p>}
      <SkewButton size="lg" className="w-full" disabled={pending} arrow>
        {pending ? "Placing order…" : "Place demo order"}
      </SkewButton>
    </form>
  );
}
