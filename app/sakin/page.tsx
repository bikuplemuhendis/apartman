import { requireRole } from "@/lib/auth";
import { loadResidentHome } from "@/lib/context";
import { db } from "@/lib/db";
import { money, formatDate } from "@/lib/format";
import { Button, Card } from "@/components/ui";
import { payChargeAction } from "@/lib/actions";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["resident"]);
  const home = await loadResidentHome(user);
  if (!home) redirect("/giris");
  const open = home.unit.charges.filter((c) => c.status !== "paid");
  const due = open.reduce((s, c) => s + c.amountKurus + c.lateKurus - c.paidKurus, 0);
  const firstOpen = open[0];
  const announcements = await db.announcement.findMany({
    where: { siteId: home.unit.siteId },
    orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
    take: 3,
  });
  const waitingParcel = home.unit.parcels.find((p) => p.status !== "delivered");

  return (
    <div className="space-y-4">
      <section className="rounded-[1.6rem] bg-olive p-5 text-paper">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">Açık bakiye</p>
        <p className="mt-1 font-display text-4xl tracking-tight">{money(due)}</p>
        <p className="mt-1 text-sm text-paper/70">
          {open.length ? `${open.length} kalem · ATS ${home.unit.atsCode}` : "Borcunuz yok."}
        </p>
        {firstOpen ? (
          <form action={payChargeAction} className="mt-4">
            <input type="hidden" name="chargeId" value={firstOpen.id} />
            <Button type="submit" className="w-full bg-clay hover:bg-clay-2">
              Avlu Pay ile öde
            </Button>
          </form>
        ) : null}
      </section>

      <div className="grid grid-cols-2 gap-2">
        {[
          { href: "/sakin/talepler/yeni", label: "Talep aç" },
          { href: "/sakin/rezervasyon", label: "Tesis" },
          { href: "/sakin/ziyaretci", label: "Ziyaretçi çağır" },
          { href: "/sakin/kargo", label: "Kargo" },
        ].map((x) => (
          <Link key={x.href} href={x.href} className="rounded-2xl border border-line bg-white/70 px-3 py-4 text-sm font-semibold">
            {x.label}
          </Link>
        ))}
      </div>

      {waitingParcel ? (
        <Card>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-clay">Kapıda kargo</p>
          <p className="mt-1 font-semibold">{waitingParcel.carrier}</p>
          <p className="text-sm text-ink-soft">{waitingParcel.trackingNo ?? "Takip no yok"}</p>
        </Card>
      ) : null}

      <div>
        <div className="mb-2 flex items-center justify-between">
          <h2 className="font-display text-xl">Duyurular</h2>
          <Link href="/sakin/duyurular" className="text-xs font-semibold text-clay">
            Tümü
          </Link>
        </div>
        <div className="space-y-2">
          {announcements.map((a) => (
            <article key={a.id} className="rounded-2xl border border-line bg-white/70 p-3">
              <p className="text-[11px] text-ink-soft">{formatDate(a.createdAt)}</p>
              <p className="font-semibold">{a.title}</p>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
