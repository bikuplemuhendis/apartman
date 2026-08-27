"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, CalendarRange, Home, LayoutGrid, Wallet } from "lucide-react";
import { cn } from "@/lib/format";

const tabs = [
  { href: "/sakin", label: "Avlu", icon: Home },
  { href: "/sakin/aidat", label: "Aidat", icon: Wallet },
  { href: "/sakin/talepler", label: "Talep", icon: Bell },
  { href: "/sakin/rezervasyon", label: "Tesis", icon: CalendarRange },
  { href: "/sakin/daha", label: "Daha", icon: LayoutGrid },
];

export function ResidentShell({
  children,
  siteName,
  unitLabel,
}: {
  children: React.ReactNode;
  siteName: string;
  unitLabel: string;
}) {
  const pathname = usePathname();
  return (
    <div className="mx-auto flex min-h-dvh max-w-lg flex-col bg-paper">
      <header className="sticky top-0 z-20 border-b border-line bg-paper/90 px-4 py-3 backdrop-blur">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-clay">{siteName}</p>
        <p className="font-display text-xl leading-tight">{unitLabel}</p>
      </header>
      <main className="flex-1 px-4 py-4 pb-24">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {tabs.map((tab) => {
            const active = tab.href === "/sakin" ? pathname === "/sakin" : pathname.startsWith(tab.href);
            const Icon = tab.icon;
            return (
              <li key={tab.href}>
                <Link
                  href={tab.href}
                  className={cn(
                    "flex flex-col items-center gap-0.5 py-2 text-[10px] font-semibold text-ink-soft",
                    active && "text-clay",
                  )}
                >
                  <Icon size={20} />
                  {tab.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
