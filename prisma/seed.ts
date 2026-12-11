import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { writeDefaultProducts, writeSampleOrders } from "../src/lib/demo-data";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });

async function main() {
  const email = (process.env.ADMIN_EMAIL || "admin@arcline.example").toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (password) {
    const passwordHash = await bcrypt.hash(password, 10);
    await db.user.upsert({ where: { email }, update: { passwordHash }, create: { email, name: "Shop admin", passwordHash, role: "ADMIN" } });
  } else {
    console.warn("ADMIN_PASSWORD is empty: no admin account created.");
  }
  await db.user.upsert({
    where: { email: "demo@arcline.example" },
    update: {},
    create: { email: "demo@arcline.example", name: "Demo visitor", passwordHash: "!", role: "DEMO" },
  });
  // Never overwrite a real catalogue: products are only written into an empty table.
  if ((await db.product.count()) === 0) await writeDefaultProducts(db);
  if (process.env.DEMO_MODE === "true") await writeSampleOrders(db);
  console.log("Seed done:", await db.product.count(), "products,", await db.order.count(), "orders");
}

main().finally(() => db.$disconnect());
