"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cart, useCart } from "@/lib/cart";
import { Mark } from "@/components/ui";

const NAV = [
  { href: "/shop", label: "Shop" },
  { href: "/shop?category=HEADPHONES", label: "Audio" },
  { href: "/shop?category=KEYBOARDS", label: "Keyboards" },
  { href: "/setup", label: "Setup builder", hot: true },
];

export function Header() {
  const { count } = useCart();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 12);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${scrolled || menu ? "border-b border-line bg-night/80 backdrop-blur-xl" : ""}`}>
      <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between gap-6 px-5 md:px-8">
        <Link href="/" className="flex items-center gap-2.5" aria-label="Arcline home">
          <Mark className="size-7" />
          <span className="font-display text-lg font-extrabold tracking-[0.08em]">ARCLINE</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="relative text-sm text-frost/80 transition hover:text-frost">
              {n.label}
              {n.hot && <span className="absolute -top-2 -right-5 -skew-x-12 bg-volt px-1 font-mono text-[8px] font-bold text-night">AI</span>}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/shop" aria-label="Search products" className="hidden h-10 w-56 -skew-x-[14deg] items-center border border-line px-4 text-sm text-frost-soft transition hover:border-frost/40 lg:flex">
            <span className="flex skew-x-[14deg] items-center gap-2">
              <SearchIcon /> Search gear…
            </span>
          </Link>
          <button onClick={cart.open} className="relative grid size-10 -skew-x-[14deg] place-items-center border border-line transition hover:border-frost/40" aria-label={`Open cart, ${count} items`}>
            <span className="skew-x-[14deg]">
              <BagIcon />
            </span>
            {count > 0 && <span className="absolute -top-2 -right-2 grid size-5 skew-x-[14deg] place-items-center bg-volt font-mono text-[10px] font-bold text-night">{count}</span>}
          </button>
          <button onClick={() => setMenu((m) => !m)} className="grid size-10 place-items-center md:hidden" aria-expanded={menu} aria-label="Menu">
            <span className="font-mono text-[11px] tracking-widest">{menu ? "✕" : "☰"}</span>
          </button>
        </div>
      </div>
      {menu && (
        <nav className="border-t border-line px-5 py-4 md:hidden" aria-label="Mobile">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setMenu(false)} className="block border-b border-line py-4 font-display text-3xl font-bold last:border-0">
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <circle cx="7" cy="7" r="4.5" />
      <path d="m10.5 10.5 3 3" />
    </svg>
  );
}
function BagIcon() {
  return (
    <svg viewBox="0 0 20 20" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <path d="M4 6h12l-1 11H5L4 6Z" />
      <path d="M7 8V5a3 3 0 0 1 6 0v3" />
    </svg>
  );
}
