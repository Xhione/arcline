import type { Metadata } from "next";
import { getProducts } from "@/lib/products";
import { aiEnabled } from "@/lib/ai/gemini";
import { SetupBuilder } from "@/components/shop/setup-builder";

export const metadata: Metadata = {
  title: "AI setup builder",
  description: "Tell us what you do, what you own and your budget. Our AI builds a desk setup from the catalogue, with a reason for every piece.",
  alternates: { canonical: "/setup" },
};

export default async function SetupPage() {
  const products = (await getProducts()).map(({ id, slug, name, image, imageAlt, category, priceCents, variants, highlights, stock }) => ({ id, slug, name, image, imageAlt, category, priceCents, variants, highlights, stock }));
  return (
    <main className="relative min-h-[100svh] overflow-hidden">
      <div aria-hidden className="grid-bg pointer-events-none absolute inset-0" />
      <div aria-hidden className="pointer-events-none absolute -top-40 right-[-10%] size-[640px] rounded-full bg-volt/15 blur-[140px]" />
      <div className="relative mx-auto max-w-[1300px] px-5 pt-32 pb-28 md:px-8">
        <h1 className="font-mono text-[11px] tracking-[0.22em] text-frost-soft uppercase">AI setup builder</h1>
        <p className="mt-3 max-w-xl text-frost-soft">Four quick questions. Then the AI reads the whole catalogue and puts together a setup that fits your budget, with a reason for every piece.</p>
        <div className="mt-12">
          <SetupBuilder products={products} aiOn={aiEnabled()} />
        </div>
      </div>
    </main>
  );
}
