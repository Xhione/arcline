import Image from "next/image";
import { SkewLink } from "@/components/ui";

export function NotFoundContent() {
  return (
    <main className="mx-auto grid min-h-[100svh] max-w-[1100px] items-center gap-10 px-5 pt-24 pb-16 md:grid-cols-2 md:px-8">
      <div>
        <p className="font-mono text-[11px] tracking-[0.22em] text-aqua uppercase">404 · page not found</p>
        <h1 className="mt-4 font-display text-6xl leading-[0.95] font-extrabold tracking-tight">Signal lost.</h1>
        <p className="mt-5 max-w-sm text-lg text-frost-soft">The page moved or the product is gone for good. Plenty more on the shelves.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <SkewLink href="/shop">Shop gear</SkewLink>
          <SkewLink href="/setup" variant="ghost">Ask the AI</SkewLink>
        </div>
      </div>
      <div className="relative aspect-square overflow-hidden border border-line [clip-path:polygon(28px_0,100%_0,100%_calc(100%-28px),calc(100%-28px)_100%,0_100%,0_28px)]">
        <Image src="https://images.unsplash.com/photo-1666771410003-8437c4781d49?auto=format&fit=crop&w=900&q=80" alt="A monitor with a black, empty screen" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover opacity-80" />
        <span className="absolute inset-0 grid place-items-center font-mono text-7xl font-bold text-frost/20">404</span>
      </div>
    </main>
  );
}
