import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { PRODUCTS_TAG } from "@/lib/products";
import { writeDefaultProducts, writeSampleOrders } from "@/lib/demo-data";

// Vercel Cron calls this every night (see vercel.json) with "Authorization: Bearer $CRON_SECRET".
// In the public demo anyone can edit the catalogue, so the original shop is restored daily.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (process.env.DEMO_MODE !== "true") return NextResponse.json({ skipped: "DEMO_MODE is off" });
  await writeDefaultProducts(db);
  await writeSampleOrders(db);
  const weekAgo = new Date(Date.now() - 7 * 86_400_000);
  // Checkouts nobody finished, and old test orders from visitors.
  await db.order.updateMany({ where: { status: "PENDING", createdAt: { lt: new Date(Date.now() - 86_400_000) } }, data: { status: "CANCELLED" } });
  await db.order.deleteMany({ where: { sample: false, createdAt: { lt: weekAgo } } });
  revalidateTag(PRODUCTS_TAG, { expire: 0 });
  return NextResponse.json({ ok: true, resetAt: new Date().toISOString() });
}
