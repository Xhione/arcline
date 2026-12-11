"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, LayoutDashboard, LogOut, Package, Receipt } from "lucide-react";
import { Mark } from "@/components/ui";

const items = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: Receipt },
];

export function Sidebar({ logoutAction, user, toShip }: { logoutAction: () => Promise<void>; user: { name: string; role: string }; toShip: number }) {
  const path = usePathname();
  const active = (href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));

  return (
    <aside className="flex shrink-0 flex-col border-line bg-coal/60 lg:sticky lg:top-0 lg:h-dvh lg:w-60 lg:border-r">
      <div className="flex items-center justify-between px-6 py-6">
        <Link href="/admin" className="flex items-center gap-2">
          <Mark className="size-6" />
          <span className="font-display text-lg leading-none font-extrabold tracking-[0.08em]">ARCLINE</span>
        </Link>
        <form action={logoutAction} className="lg:hidden">
          <button className="text-sm text-frost-soft">Sign out</button>
        </form>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:pb-0" aria-label="Admin">
        {items.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={active(href) ? "page" : undefined}
            className={`flex shrink-0 items-center gap-3 border-l-2 px-3 py-2.5 text-[15px] transition ${active(href) ? "border-aqua bg-volt/10 text-frost" : "border-transparent text-frost-soft hover:bg-white/5 hover:text-frost"}`}
          >
            <Icon className="size-[17px]" strokeWidth={1.6} aria-hidden />
            {label}
            {href === "/admin/orders" && toShip > 0 && <span className="ml-auto bg-volt px-1.5 font-mono text-[10px] font-bold text-night">{toShip}</span>}
          </Link>
        ))}
        <Link href="/" target="_blank" className="flex shrink-0 items-center gap-3 border-l-2 border-transparent px-3 py-2.5 text-[15px] text-frost-soft hover:bg-white/5 hover:text-frost lg:mt-auto">
          <ExternalLink className="size-[17px]" strokeWidth={1.6} aria-hidden />
          View shop
        </Link>
      </nav>
      <div className="hidden border-t border-line p-4 lg:block">
        <div className="mb-3 flex items-center gap-3">
          <span className="grid size-9 -skew-x-[14deg] place-items-center bg-gradient-to-br from-volt to-aqua font-display text-lg font-bold text-night">
            <span className="skew-x-[14deg]">{user.name.charAt(0)}</span>
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm">{user.name}</p>
            <p className="font-mono text-[10px] tracking-wide text-frost-soft uppercase">{user.role === "DEMO" ? "Demo access" : "Administrator"}</p>
          </div>
        </div>
        <form action={logoutAction}>
          <button className="flex w-full items-center gap-2 px-3 py-2 text-sm text-frost-soft hover:bg-white/5 hover:text-frost">
            <LogOut className="size-4" strokeWidth={1.6} aria-hidden /> Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
