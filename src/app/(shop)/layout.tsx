import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, JetBrains_Mono } from "next/font/google";
import { Header } from "@/components/shop/header";
import { Footer } from "@/components/shop/footer";
import { CartDrawer } from "@/components/shop/cart-drawer";
import { RouteWatcher } from "@/components/shop/route-watcher";
import { Effects } from "@/components/effects";
import { Suspense } from "react";
import "../globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const description = "Headphones, keyboards, mice, monitors and PCs. Next-day dispatch from Berlin and an AI setup builder that fits your budget.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Arcline — Audio, peripherals and PCs", template: "%s — Arcline" },
  description,
  openGraph: { title: "Arcline — Gear that keeps up.", description, type: "website", siteName: "Arcline" },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#07080b" };

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="grain min-h-dvh">
        <Effects />
        <Header />
        {children}
        <Footer />
        <CartDrawer />
        <Suspense fallback={null}>
          <RouteWatcher />
        </Suspense>
      </body>
    </html>
  );
}
