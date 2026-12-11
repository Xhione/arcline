import { Cpu, Headphones, Keyboard, Laptop, Mic, Monitor, Mouse, Sparkles } from "lucide-react";

const ICONS = { HEADPHONES: Headphones, KEYBOARDS: Keyboard, MICE: Mouse, MONITORS: Monitor, LAPTOPS: Laptop, DESKTOPS: Cpu, STREAMING: Mic } as const;

export function CategoryIcon({ kind, className = "size-6" }: { kind: string; className?: string }) {
  const Icon = ICONS[kind as keyof typeof ICONS] ?? Sparkles;
  return <Icon className={className} strokeWidth={1.4} aria-hidden />;
}
