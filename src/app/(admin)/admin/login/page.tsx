import type { Metadata } from "next";
import Link from "next/link";
import { demoEnabled } from "@/auth";
import { LoginForm } from "@/components/admin/login-form";
import Image from "next/image";
import { Mark } from "@/components/ui";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="grain grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden overflow-hidden border-r border-line bg-coal lg:block">
        <Image src="https://images.unsplash.com/photo-1679666600450-827f3486b4b3?auto=format&fit=crop&w=1400&q=80" alt="" fill sizes="50vw" className="object-cover opacity-40" priority />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-coal via-coal/70 to-coal/30" />
        <div aria-hidden className="absolute top-1/3 left-1/2 size-[520px] -translate-x-1/2 rounded-full bg-volt/20 blur-[120px]" />
        <div className="absolute inset-0 flex flex-col p-12">
          <p className="flex items-center gap-2 font-display text-xl font-extrabold tracking-[0.08em]"><Mark className="size-7" /> ARCLINE</p>
          <div className="mt-auto">
            <p className="font-display text-5xl leading-[1.02] font-extrabold tracking-tight">
              Your store,
              <br />
              <span className="text-aqua">run from one screen.</span>
            </p>
            <ul className="mt-6 space-y-2 text-frost/80">
              <li>◇ Add products and write the copy with AI</li>
              <li>◇ Track paid orders from packing to doorstep</li>
              <li>◇ See revenue, top sellers and low stock at a glance</li>
            </ul>
          </div>
          <p className="mt-10 font-mono text-[10px] tracking-[0.18em] text-frost-soft uppercase">Demo project for a fictional store</p>
        </div>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <p className="flex items-center gap-2 font-display text-xl font-extrabold tracking-[0.08em] lg:hidden"><Mark className="size-7" /> ARCLINE</p>
          <h1 className="mt-8 font-display text-4xl font-extrabold lg:mt-0">Shop admin</h1>
          <p className="mt-2 text-frost-soft">Products, orders and AI copywriting.</p>
          <LoginForm demo={demoEnabled()} />
          <Link href="/" className="mt-8 block text-center text-sm text-frost-soft hover:text-frost">
            ← Back to the shop
          </Link>
        </div>
      </div>
    </main>
  );
}
