"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Logo } from "./logo";
import { managerNav } from "@/lib/nav";
import { cn } from "@/lib/format";
import { logoutAction } from "@/lib/actions";
import { SiteSwitch } from "./site-switch";

export function ManagerShell({
  children,
  userName,
  siteName,
  siteId,
  sites,
  roleLabel,
}: {
  children: React.ReactNode;
  userName: string;
  siteName: string;
  siteId: string;
  sites: { id: string; name: string }[];
  roleLabel: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const nav = (
    <nav className="space-y-5">
      {managerNav.map((group) => (
        <div key={group.label}>
          <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-paper/45">
            {group.label}
          </p>
          <ul className="mt-1.5 space-y-0.5">
            {group.items.map((item) => {
              const active = pathname === item.href;
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-paper/75 hover:bg-white/8 hover:text-paper",
                      active && "bg-white/12 text-paper",
                    )}
                  >
                    <Icon size={16} />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-dvh bg-paper md:grid md:grid-cols-[240px_1fr]">
      <aside className="hidden bg-olive text-paper md:sticky md:top-0 md:flex md:h-dvh md:flex-col">
        <div className="border-b border-white/10 px-4 py-4">
          <Logo inverted />
          <p className="mt-3 truncate text-xs text-paper/60">{siteName}</p>
          <SiteSwitch currentId={siteId} sites={sites} />
        </div>
        <div className="flex-1 overflow-y-auto px-2 py-4">{nav}</div>
        <div className="border-t border-white/10 p-4 text-xs">
          <p className="font-semibold">{userName}</p>
          <p className="text-paper/55">{roleLabel}</p>
          <form action={logoutAction}>
            <button className="mt-2 text-gold">Çıkış</button>
          </form>
        </div>
      </aside>

      <div className="flex min-h-dvh flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-paper/90 px-4 py-3 backdrop-blur md:hidden">
          <button type="button" onClick={() => setOpen(true)} aria-label="Menü" className="rounded-lg p-1">
            <Menu size={22} />
          </button>
          <Logo withWord />
          <span className="w-8" />
        </header>
        {open ? (
          <div className="fixed inset-0 z-40 md:hidden">
            <button className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} aria-label="Kapat" />
            <div className="absolute inset-y-0 left-0 w-[84%] max-w-xs overflow-y-auto bg-olive p-4 text-paper">
              <div className="mb-4 flex items-center justify-between">
                <Logo inverted />
                <button type="button" onClick={() => setOpen(false)} aria-label="Kapat">
                  <X />
                </button>
              </div>
              <p className="mb-2 truncate text-xs text-paper/60">{siteName}</p>
              <SiteSwitch currentId={siteId} sites={sites} />
              <div className="mt-4">{nav}</div>
            </div>
          </div>
        ) : null}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 pb-10 sm:px-6">{children}</main>
      </div>
    </div>
  );
}
