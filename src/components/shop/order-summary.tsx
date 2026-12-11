import { money } from "@/lib/pricing";

type Item = { id: string; name: string; variant: string; plan: string; unitCents: number; qty: number };

export function OrderSummary({ items, subtotal, shipping, total }: { items: Item[]; subtotal: number; shipping: number; total: number }) {
  return (
    <div className="h-fit border border-line bg-soot/50 p-6">
      <ul className="space-y-3">
        {items.map((i) => (
          <li key={i.id} className="flex justify-between gap-4">
            <span>
              <span className="font-display font-bold">{i.qty} × {i.name}</span>
              <span className="block font-mono text-[10px] tracking-wider text-frost-soft uppercase">
                {i.plan === "care" ? <span className="text-aqua">Monthly · first month today</span> : i.variant || "Standard"}
              </span>
            </span>
            <span className="font-mono text-sm">{money(i.unitCents * i.qty)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-5 space-y-2 border-t border-line pt-4 text-sm text-frost-soft">
        <p className="flex justify-between"><span>Subtotal</span><span className="font-mono text-frost">{money(subtotal)}</span></p>
        <p className="flex justify-between"><span>Delivery</span><span className="font-mono text-frost">{shipping ? money(shipping) : "Free"}</span></p>
        <p className="flex justify-between border-t border-line pt-3 font-display text-xl font-bold text-frost"><span>Total</span><span>{money(total)}</span></p>
      </div>
    </div>
  );
}
