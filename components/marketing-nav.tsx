"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "./logo";
import { cn } from "@/lib/format";

const links = [
  { href: "/ozellikler", label: "Özellikler" },
  { href: "/paketler", label: "Paketler" },
  { href: "/s/zeytinlik", label: "Örnek site" },
];

export function MarketingNav() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" aria-label="Avlu ana sayfa">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium text-ink-soft sm:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={cn("hover:text-ink", pathname === l.href && "text-ink")}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/giris" className="rounded-full px-3 py-2 text-sm font-semibold text-olive">
            Giriş
          </Link>
          <Link
            href="/giris"
            className="rounded-full bg-clay px-4 py-2 text-sm font-semibold text-white hover:bg-clay-2"
          >
            Demo
          </Link>
        </div>
      </div>
    </header>
  );
}

export function MarketingFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-olive text-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between">
        <Logo inverted />
        <p className="max-w-md text-sm text-paper/70">
          Avlu, Apsiyon ve benzeri tesis yönetimi yazılımlarına alternatif olarak tasarlanmış bir
          demo üründür. Marka ve görsel kimlik özgünüdür.
        </p>
      </div>
    </footer>
  );
}
