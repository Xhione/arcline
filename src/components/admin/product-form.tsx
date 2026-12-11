"use client";

import Image from "next/image";
import { useActionState, useState, useTransition } from "react";
import { saveProduct, writeCopy, type ProductState } from "@/app/(admin)/admin/product-actions";
import { input, label } from "@/components/admin/ui";
import { SkewButton } from "@/components/ui";
import { TONES, type CopyTone } from "@/lib/ai/copy";
import { CATEGORIES, CATEGORY_LABEL, money, parseVariants, type Category } from "@/lib/pricing";
import { isAllowedImage } from "@/lib/product-input";
import { TAGS, TAG_LABEL } from "@/lib/tags";

export type ProductValues = {
  name: string;
  slug: string;
  category: Category;
  tagline: string;
  description: string;
  highlights: string[];
  specs: string[];
  tags: string[];
  image: string;
  imageAlt: string;
  variantLabel: string;
  variants: string[];
  priceCents: number;
  compareCents: number | null;
  stock: number;
  featured: boolean;
  published: boolean;
};

const cents = (c: number | null) => (c == null ? "" : (c / 100).toFixed(2));
const variantsText = (list: string[]) => parseVariants(list).map((v) => (v.extraCents ? `${v.name} | +${(v.extraCents / 100).toFixed(v.extraCents % 100 ? 2 : 0)}` : v.name)).join("\n");
const lines = (t: string) => t.split("\n").map((l) => l.trim()).filter(Boolean);

function Field({ name, title, error, hint, children }: { name: string; title: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block" htmlFor={name}>
      <span className={label}>{title}</span>
      {children}
      {error ? <span className="mt-1 block text-sm text-aqua">{error}</span> : hint ? <span className="mt-1 block text-xs text-frost-soft">{hint}</span> : null}
    </label>
  );
}

export function ProductForm({ id, initial }: { id: string | null; initial: ProductValues }) {
  const [state, action, pending] = useActionState<ProductState, FormData>(saveProduct.bind(null, id), {});
  const [v, setV] = useState({
    ...initial,
    highlightsText: initial.highlights.join("\n"),
    specsText: initial.specs.join("\n"),
    variantsText: variantsText(initial.variants),
    price: cents(initial.priceCents),
    notes: "",
  });
  const [tone, setTone] = useState<CopyTone>(TONES[0]);
  const [aiPending, startAi] = useTransition();
  const [aiNote, setAiNote] = useState("");
  const e = state.errors ?? {};
  const set = <K extends keyof typeof v>(k: K, val: (typeof v)[K]) => setV((x) => ({ ...x, [k]: val }));
  const toggleTag = (t: string) => set("tags", v.tags.includes(t) ? v.tags.filter((x) => x !== t) : [...v.tags, t]);
  const imageOk = isAllowedImage(v.image);
  const previewPrice = Math.round(Number(v.price.replace(",", ".")) * 100);

  function generate() {
    setAiNote("");
    startAi(async () => {
      const r = await writeCopy({ name: v.name, category: v.category, specs: lines(v.specsText), tags: v.tags, notes: v.notes }, tone);
      if ("error" in r) return setAiNote(r.error);
      setV((x) => ({ ...x, tagline: r.tagline, description: r.description, highlightsText: r.highlights.join("\n") }));
      setAiNote(r.source === "ai" ? "Written by Gemini. Read it through, then save." : "AI is off, so a template wrote this. Edit as you like.");
    });
  }

  return (
    <form action={action} className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="space-y-8">
        {/* Basics */}
        <section className="space-y-5 border border-line bg-coal/60 p-5">
          <h2 className="font-display text-xl font-bold">The product</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field name="name" title="Name" error={e.name}>
              <input id="name" name="name" value={v.name} onChange={(x) => set("name", x.target.value)} className={input} aria-invalid={!!e.name} required />
            </Field>
            <Field name="category" title="Category">
              <select id="category" name="category" value={v.category} onChange={(x) => set("category", x.target.value as Category)} className={input}>
                {CATEGORIES.map((c) => <option key={c} value={c} className="bg-coal">{CATEGORY_LABEL[c]}</option>)}
              </select>
            </Field>
          </div>
          <Field name="specs" title="Specifications" error={e.specs} hint="One per line, as “Label: value”. The AI writes the copy from these.">
            <textarea id="specs" name="specs" value={v.specsText} onChange={(x) => set("specsText", x.target.value)} rows={6} className={`${input} resize-y font-mono text-sm`} aria-invalid={!!e.specs} placeholder={"Driver: 40 mm\nBattery: 50 h\nWeight: 254 g"} />
          </Field>
          <fieldset>
            <legend className={label}>Good for {e.tags && <span className="ml-2 normal-case tracking-normal text-aqua">{e.tags}</span>}</legend>
            <input type="hidden" name="tags" value={v.tags.join(",")} />
            <div className="flex flex-wrap gap-2">
              {TAGS.map((t) => {
                const on = v.tags.includes(t);
                return (
                  <button key={t} type="button" onClick={() => toggleTag(t)} aria-pressed={on} className={`-skew-x-[14deg] border px-3 py-1.5 transition ${on ? "border-aqua bg-volt/15" : "border-line text-frost-soft hover:border-frost/40"}`}>
                    <span className="block skew-x-[14deg] text-sm">{on ? "✓ " : ""}{TAG_LABEL[t]}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        </section>

        {/* Copy */}
        <section className="space-y-5 border border-line bg-coal/60 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl font-bold">Shop copy</h2>
            <div className="flex flex-wrap items-center gap-2">
              <select value={tone} onChange={(x) => setTone(x.target.value as CopyTone)} aria-label="Tone of voice" className="border border-line bg-coal px-3 py-2 text-sm outline-none focus:border-aqua">
                {TONES.map((t) => <option key={t}>{t}</option>)}
              </select>
              <SkewButton type="button" size="sm" onClick={generate} disabled={aiPending}>
                {aiPending ? "Writing…" : "✦ Write with AI"}
              </SkewButton>
            </div>
          </div>
          <Field name="ai-notes" title="Notes for the AI (optional)" hint="Anything the specs don't say: who it's for, what makes it different. Not shown in the shop.">
            <input id="ai-notes" value={v.notes} onChange={(x) => set("notes", x.target.value.slice(0, 300))} className={input} placeholder="Our quietest keyboard, popular with people who share an office" />
          </Field>
          {aiNote && <p className="border-l-2 border-aqua pl-3 text-sm text-frost/85" role="status">{aiNote}</p>}
          <div className={`space-y-5 transition ${aiPending ? "animate-pulse opacity-50" : ""}`}>
            <Field name="tagline" title="Tagline" error={e.tagline}>
              <input id="tagline" name="tagline" value={v.tagline} onChange={(x) => set("tagline", x.target.value)} className={input} maxLength={90} />
            </Field>
            <Field name="description" title="Description" error={e.description} hint={`${v.description.length}/900`}>
              <textarea id="description" name="description" value={v.description} onChange={(x) => set("description", x.target.value)} rows={5} className={`${input} resize-y`} maxLength={900} />
            </Field>
            <Field name="highlights" title="Highlights" error={e.highlights} hint="Up to 4, one per line, short">
              <textarea id="highlights" name="highlights" value={v.highlightsText} onChange={(x) => set("highlightsText", x.target.value)} rows={4} className={`${input} resize-y`} aria-invalid={!!e.highlights} />
            </Field>
          </div>
        </section>

        {/* Photo & options */}
        <section className="grid gap-5 border border-line bg-coal/60 p-5 sm:grid-cols-2">
          <h2 className="font-display text-xl font-bold sm:col-span-2">Photo & options</h2>
          <Field name="image" title="Photo link" error={e.image} hint="Unsplash photo URL (free licence)">
            <input id="image" name="image" value={v.image} onChange={(x) => set("image", x.target.value)} className={input} aria-invalid={!!e.image} placeholder="https://images.unsplash.com/photo-…" required />
          </Field>
          <Field name="imageAlt" title="Photo description" hint="For screen readers and search engines">
            <input id="imageAlt" name="imageAlt" value={v.imageAlt} onChange={(x) => set("imageAlt", x.target.value)} className={input} maxLength={120} />
          </Field>
          <Field name="variantLabel" title="Options are called" hint="Colour, Switches, Storage… Empty if none">
            <input id="variantLabel" name="variantLabel" value={v.variantLabel} onChange={(x) => set("variantLabel", x.target.value)} className={input} maxLength={30} />
          </Field>
          <Field name="variants" title="Options" error={e.variants} hint="One per line. Extra price: “1 TB | +120”">
            <textarea id="variants" name="variants" value={v.variantsText} onChange={(x) => set("variantsText", x.target.value)} rows={3} className={`${input} resize-y font-mono text-sm`} aria-invalid={!!e.variants} />
          </Field>
        </section>

        {/* Price & stock */}
        <section className="grid gap-5 border border-line bg-coal/60 p-5 sm:grid-cols-3">
          <h2 className="font-display text-xl font-bold sm:col-span-3">Price & stock</h2>
          <Field name="price" title="Price (€)" error={e.price} hint="For the first option">
            <input id="price" name="price" inputMode="decimal" value={v.price} onChange={(x) => set("price", x.target.value)} className={input} aria-invalid={!!e.price} required />
          </Field>
          <Field name="compare" title="Old price (€)" error={e.compare} hint="Fill in to show a deal">
            <input id="compare" name="compare" inputMode="decimal" defaultValue={cents(initial.compareCents)} className={input} aria-invalid={!!e.compare} />
          </Field>
          <Field name="stock" title="In stock" error={e.stock}>
            <input id="stock" name="stock" type="number" min={0} max={9999} defaultValue={initial.stock} className={input} />
          </Field>
          <Field name="slug" title="Web address" error={e.slug} hint="Leave empty to make one from the name">
            <input id="slug" name="slug" defaultValue={initial.slug} className={input} placeholder="halo-anc" />
          </Field>
          <label className="flex items-center gap-3 self-end pb-3">
            <input type="checkbox" name="featured" defaultChecked={initial.featured} className="size-4 accent-[#7c5cff]" /> Staff pick on the home page
          </label>
          <label className="flex items-center gap-3 self-end pb-3">
            <input type="checkbox" name="published" defaultChecked={initial.published} className="size-4 accent-[#7c5cff]" /> Visible in the shop
          </label>
        </section>
      </div>

      {/* Live preview */}
      <aside className="space-y-5 lg:sticky lg:top-8 lg:self-start">
        <div className="overflow-hidden border border-line bg-coal">
          <div className="relative aspect-[4/3.4] bg-night">
            {imageOk ? (
              <Image src={v.image} alt="" fill sizes="320px" className="object-cover" />
            ) : (
              <span className="absolute inset-0 grid place-items-center px-8 text-center text-sm text-frost-soft">Paste an Unsplash photo link to see it here</span>
            )}
            <span className="absolute top-3 left-4 bg-night/70 px-2 py-0.5 font-mono text-[9px] tracking-[0.2em] text-frost-soft uppercase">Live preview</span>
          </div>
          <div className="p-4">
            <p className="font-mono text-[9px] tracking-[0.2em] text-frost-soft uppercase">{CATEGORY_LABEL[v.category]}</p>
            <p className="mt-1 font-display text-xl font-bold">{v.name || "New product"}</p>
            <p className="mt-1 line-clamp-1 text-sm text-frost-soft">{lines(v.highlightsText).slice(0, 2).join(" · ") || "Highlights"}</p>
            <p className="mt-3 font-mono text-lg">{previewPrice > 0 ? money(previewPrice) : "€—"}</p>
          </div>
        </div>
        <SkewButton size="lg" className="w-full" disabled={pending}>
          {pending ? "Saving…" : id ? "Save changes" : "Create product"}
        </SkewButton>
        {state.saved && <p className="text-center text-sm text-emerald-300" role="status">Saved. The shop is updated.</p>}
        {Object.keys(e).length > 0 && <p className="text-center text-sm text-aqua" role="alert">Please fix the fields marked above.</p>}
      </aside>
    </form>
  );
}
