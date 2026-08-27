"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./logo";
import { logoutAction } from "@/lib/actions";
import { cn } from "@/lib/format";

export function OpsShell({
  children,
  title,
  userName,
  links,
  wide = false,
}: {
  children: React.ReactNode;
  title: string;
  userName: string;
  links: { href: string; label: string }[];
  wide?: boolean;
}) {
  const pathname = usePathname();
  return (
    <div className={cn("mx-auto flex min-h-dvh flex-col bg-paper", wide ? "max-w-6xl" : "max-w-lg")}>
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-olive px-4 py-3 text-paper">
        <Logo inverted />
        <div className="text-right">
          <p className="text-xs text-paper/60">{title}</p>
          <p className="text-sm font-semibold">{userName}</p>
        </div>
      </header>
      <nav className="flex gap-2 overflow-x-auto border-b border-line bg-paper px-3 py-2 hide-scrollbar">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={cn(
              "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold text-ink-soft",
              pathname === l.href && "bg-olive text-paper",
            )}
          >
            {l.label}
          </Link>
        ))}
        <form action={logoutAction}>
          <button className="shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold text-rose">Çıkış</button>
        </form>
      </nav>
      <main className="flex-1 px-4 py-4">{children}</main>
    </div>
  );
}
