import Link from "next/link";
import { logoutAction } from "@/lib/actions";
import { requireRole } from "@/lib/auth";

const items = [
  { href: "/sakin/kargo", label: "Kargo" },
  { href: "/sakin/ziyaretci", label: "Ziyaretçi daveti" },
  { href: "/sakin/duyurular", label: "Duyurular" },
  { href: "/sakin/anketler", label: "Anketler" },
  { href: "/sakin/komsular", label: "Komşular" },
  { href: "/sakin/belgeler", label: "Belgeler" },
  { href: "/sakin/araclar", label: "Araçlarım" },
  { href: "/sakin/profil", label: "Profil" },
  { href: "/s/zeytinlik", label: "Site web’i" },
];

export default async function Page() {
  await requireRole(["resident"]);
  return (
    <div>
      <h1 className="font-display text-3xl">Daha fazla</h1>
      <ul className="mt-4 divide-y divide-line rounded-2xl border border-line bg-white/70">
        {items.map((i) => (
          <li key={i.href}>
            <Link href={i.href} className="block px-4 py-3.5 text-sm font-semibold">
              {i.label}
            </Link>
          </li>
        ))}
      </ul>
      <form action={logoutAction} className="mt-6">
        <button className="w-full text-sm font-semibold text-rose">Çıkış</button>
      </form>
    </div>
  );
}
