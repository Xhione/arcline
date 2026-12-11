// Validation for the admin product form. Pure, so it is unit-tested.

import { z } from "zod";
import { CATEGORIES, formatVariant, type Category } from "@/lib/pricing";
import { TAGS } from "@/lib/tags";

export { CATEGORIES };

export const slugify = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

const euros = (msg: string) =>
  z
    .string()
    .trim()
    .transform((v) => v.replace(",", "."))
    .refine((v) => /^\d{1,5}(\.\d{1,2})?$/.test(v), msg)
    .transform((v) => Math.round(Number(v) * 100));

const lines = (v: unknown) =>
  String(v ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

/** Photos must come from Unsplash: the only host next/image is allowed to load from. */
export const isAllowedImage = (url: string) => {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname === "images.unsplash.com" && u.pathname.startsWith("/photo-");
  } catch {
    return false;
  }
};

/** "Name" or "Name | +120" (extra euros) → "Name" or "Name|+12000". */
export function parseVariantLine(line: string): string | null {
  const [name, extra] = line.split("|").map((x) => x.trim());
  if (!name || name.length > 40) return null;
  if (!extra) return name;
  const m = extra.replace(",", ".").match(/^\+?\s*€?\s*(\d{1,5}(\.\d{1,2})?)$/);
  if (!m) return null;
  return formatVariant({ name, extraCents: Math.round(Number(m[1]) * 100) });
}

export const ProductInput = z
  .object({
    name: z.string().trim().min(2, "Give the product a name").max(60),
    slug: z.string().trim().max(60).optional().default(""),
    category: z.enum(CATEGORIES as [Category, ...Category[]]),
    tagline: z.string().trim().max(90).default(""),
    description: z.string().trim().max(900).default(""),
    highlights: z.preprocess(lines, z.array(z.string().max(40, "Keep each highlight under 40 characters")).min(1, "Add at least one highlight").max(4, "Up to 4 highlights")),
    specs: z.preprocess(
      lines,
      z
        .array(z.string().max(90, "Keep each spec line short").refine((s) => /^[^:]{1,30}:\s*\S/.test(s), "Write specs as “Label: value”"))
        .max(12, "Up to 12 spec lines"),
    ),
    tags: z.preprocess(
      (v) => [...new Set(String(v ?? "").split(",").map((t) => t.trim()).filter(Boolean))],
      z.array(z.enum(TAGS)).max(9),
    ),
    image: z.string().trim().refine(isAllowedImage, "Paste an Unsplash photo link (https://images.unsplash.com/photo-…)"),
    imageAlt: z.string().trim().max(120).default(""),
    variantLabel: z.string().trim().max(30).default(""),
    variants: z.preprocess(
      (v) => lines(v).map(parseVariantLine),
      z
        .array(z.string().nullable())
        .max(6, "Up to 6 options")
        .refine((a) => a.every((x) => x !== null), "Write options as “Name” or “Name | +120”")
        .transform((a) => a as string[]),
    ),
    price: euros("Price like 149.90"),
    compare: z
      .string()
      .trim()
      .optional()
      .transform((v) => v || "")
      .pipe(z.union([z.literal("").transform(() => null), euros("Old price like 179.90")])),
    stock: z.coerce.number().int().min(0).max(9999),
    featured: z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean()),
    published: z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean()),
  })
  .transform((p) => ({ ...p, slug: slugify(p.slug || p.name) }))
  .refine((p) => p.slug.length >= 2, { path: ["name"], message: "Name needs letters or numbers" })
  .refine((p) => p.price >= 100, { path: ["price"], message: "At least €1.00" })
  .refine((p) => p.compare === null || p.compare > p.price, { path: ["compare"], message: "Old price must be higher than the price" })
  .refine((p) => new Set(p.variants.map((v) => v.split("|")[0])).size === p.variants.length, { path: ["variants"], message: "Option names must be different" });

export type ProductData = z.output<typeof ProductInput>;

/** Field errors as { field: first message }. */
export function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
