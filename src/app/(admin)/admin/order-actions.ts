"use server";

import { revalidatePath } from "next/cache";
import { requireViewer } from "@/lib/admin";
import { db } from "@/lib/db";

const NEXT: Record<string, string[]> = {
  PENDING: ["CANCELLED"],
  PAID: ["PACKING", "CANCELLED"],
  PACKING: ["SHIPPED"],
  SHIPPED: [],
  CANCELLED: [],
};

/** Moves an order one step along; only allowed transitions are accepted. */
export async function setOrderStatus(id: string, status: string) {
  await requireViewer();
  const order = await db.order.findUnique({ where: { id }, select: { status: true } });
  if (!order || !NEXT[order.status]?.includes(status)) return;
  await db.order.update({ where: { id }, data: { status: status as "PACKING" } });
  revalidatePath("/admin", "layout");
}
