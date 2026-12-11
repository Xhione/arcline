"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { requireViewer } from "@/lib/admin";
import { db } from "@/lib/db";
import { PRODUCTS_TAG } from "@/lib/products";
import { fieldErrors, ProductInput } from "@/lib/product-input";
import { AiError, aiEnabled, generateJson } from "@/lib/ai/gemini";
import { cleanCopy, copyPrompt, copySchema, templateCopy, TONES, type Copy, type CopyFacts, type CopyTone } from "@/lib/ai/copy";
import { writeDefaultProducts, writeSampleOrders } from "@/lib/demo-data";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { CATEGORIES } from "@/lib/product-input";

export type ProductState = { errors?: Record<string, string>; saved?: boolean };

export async function saveProduct(id: string | null, _prev: ProductState, formData: FormData): Promise<ProductState> {
  await requireViewer();
  const parsed = ProductInput.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const { price, compare, ...rest } = parsed.data;
  const data = { ...rest, priceCents: price, compareCents: compare };

  const clash = await db.product.findFirst({ where: { slug: data.slug, NOT: id ? { id } : undefined }, select: { id: true } });
  if (clash) return { errors: { slug: "Another product already uses this web address" } };

  if (id) {
    await db.product.update({ where: { id }, data });
  } else {
    const last = await db.product.aggregate({ _max: { position: true } });
    const created = await db.product.create({ data: { ...data, position: (last._max.position ?? 0) + 1 } });
    updateTag(PRODUCTS_TAG);
    redirect(`/admin/products/${created.id}?created=1`);
  }
  updateTag(PRODUCTS_TAG);
  return { saved: true };
}

export async function deleteProduct(id: string) {
  await requireViewer();
  await db.product.delete({ where: { id } }).catch(() => null);
  updateTag(PRODUCTS_TAG);
  redirect("/admin/products");
}

export async function togglePublished(id: string, published: boolean) {
  await requireViewer();
  await db.product.update({ where: { id }, data: { published } });
  updateTag(PRODUCTS_TAG);
}

export async function restoreSamples() {
  await requireViewer();
  await writeDefaultProducts(db);
  await writeSampleOrders(db);
  updateTag(PRODUCTS_TAG);
  redirect("/admin?restored=1");
}

export type CopyResult = (Copy & { source: "ai" | "template" }) | { error: string };

export async function writeCopy(facts: CopyFacts, tone: CopyTone): Promise<CopyResult> {
  const viewer = await requireViewer();
  if (!rateLimit(`copy:${viewer.id}:${clientIp(await headers())}`, 20, 10 * 60_000).ok) return { error: "Too many requests. Try again in a few minutes." };
  if (!facts?.name?.trim() || !Array.isArray(facts.specs) || !facts.specs.length) return { error: "Fill in the name and a few spec lines first." };
  const clean: CopyFacts = {
    name: String(facts.name).slice(0, 60),
    category: (CATEGORIES as readonly string[]).includes(facts.category) ? facts.category : "HEADPHONES",
    specs: facts.specs.slice(0, 12).map((s) => String(s).slice(0, 90)),
    tags: Array.isArray(facts.tags) ? facts.tags.slice(0, 9).map((t) => String(t).slice(0, 20)) : [],
    notes: String(facts.notes ?? "").slice(0, 300),
  };
  const t = (TONES as readonly string[]).includes(tone) ? tone : TONES[0];
  const fallback = templateCopy(clean);
  if (!aiEnabled()) return { ...fallback, source: "template" };
  try {
    const p = copyPrompt(clean, t);
    const ai = await generateJson<Partial<Copy>>({ system: p.system, turns: [{ role: "user", text: p.user }], schema: copySchema, maxOutputTokens: 900, timeoutMs: 20_000 });
    return { ...cleanCopy(ai, fallback), source: "ai" };
  } catch (e) {
    if (!(e instanceof AiError)) console.error("copy", e);
    return { ...fallback, source: "template" };
  }
}
