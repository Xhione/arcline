import Link from "next/link";
import { Kicker, Mark } from "@/components/ui";

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-line bg-coal">
      <div aria-hidden className="pointer-events-none absolute -bottom-40 left-1/2 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-volt/20 blur-[120px]" />
      <div className="relative mx-auto grid max-w-[1400px] gap-12 px-5 py-16 md:grid-cols-4 md:px-8">
        <div className="md:col-span-2">
          <Link href="/" className="flex items-center gap-2.5">
            <Mark className="size-8" />
            <span className="font-display text-2xl font-extrabold tracking-[0.08em]">ARCLINE</span>
          </Link>
          <p className="mt-4 max-w-sm text-frost-soft">Headphones, keyboards, monitors and PCs, tested by people who use them all day. Next-day dispatch, 30-day returns, everywhere in the EU.</p>
        </div>
        <div>
          <Kicker>Shop</Kicker>
          <ul className="mt-4 space-y-2 text-frost/80">
            <li><Link href="/shop?category=HEADPHONES" className="hover:text-aqua">Audio</Link></li>
            <li><Link href="/shop?category=MONITORS" className="hover:text-aqua">Monitors</Link></li>
            <li><Link href="/shop?category=DESKTOPS" className="hover:text-aqua">Desktops</Link></li>
            <li><Link href="/setup" className="hover:text-aqua">AI setup builder</Link></li>
          </ul>
        </div>
        <div>
          <Kicker>Store</Kicker>
          <ul className="mt-4 space-y-2 text-frost/80">
            <li>Torstraße 140, Berlin</li>
            <li>hello@arcline.example</li>
            <li>Mon–Sat, 10:00–19:00</li>
          </ul>
        </div>
      </div>
      <div className="relative mx-auto flex max-w-[1400px] flex-col gap-2 border-t border-line px-5 py-5 font-mono text-[10px] tracking-[0.18em] text-frost-soft uppercase md:flex-row md:justify-between md:px-8">
        <span>Demo store with a fictional brand · Photos from Unsplash · Payments in Stripe test mode</span>
        <Link href="/admin" className="hover:text-frost">Shop admin</Link>
      </div>
    </footer>
  );
}
