import type { Metadata } from "next";
import Link from "next/link";
import { Bricolage_Grotesque, JetBrains_Mono } from "next/font/google";
import { NotFoundContent } from "@/components/shop/not-found-content";
import { Mark } from "@/components/ui";
import "./globals.css";

// The app has two root layouts (shop and admin), so unknown URLs land here instead of a layout.
const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });

export const metadata: Metadata = { title: "Page not found — Arcline" };

export default function GlobalNotFound() {
  return (
    <html lang="en" className={`${display.variable} ${mono.variable}`}>
      <body className="grain min-h-dvh">
        <header className="absolute inset-x-0 top-0 z-10 mx-auto flex max-w-[1400px] items-center px-5 py-5 md:px-8">
          <Link href="/" className="flex items-center gap-2.5 font-display text-lg font-extrabold tracking-wide">
            <Mark className="size-7" /> ARCLINE
          </Link>
        </header>
        <NotFoundContent />
      </body>
    </html>
  );
}
