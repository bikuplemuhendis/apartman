import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { money } from "@/lib/format";
import { PageHeader, Stat, Card, Pill } from "@/components/ui";
import { workStatus } from "@/lib/labels";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["manager", "auditor", "corporate"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");

  const [units, charges, openWork, openWorkCount, parcels, visitors, overdue] = await Promise.all([
    db.unit.count({ where: { siteId: site.id } }),
    db.charge.findMany({ where: { siteId: site.id } }),
    db.workOrder.findMany({
      where: { siteId: site.id, status: { notIn: ["done", "cancelled"] } },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    db.workOrder.count({
      where: { siteId: site.id, status: { notIn: ["done", "cancelled"] } },
    }),
    db.parcel.count({ where: { siteId: site.id, status: { in: ["at_gate", "notified"] } } }),
    db.visitor.count({ where: { siteId: site.id, status: { in: ["expected", "inside"] } } }),
    db.charge.aggregate({
      where: { siteId: site.id, status: "overdue" },
      _sum: { amountKurus: true, lateKurus: true, paidKurus: true },
    }),
  ]);

  const billed = charges.reduce((s, c) => s + c.amountKurus + c.lateKurus, 0);
  const collected = charges.reduce((s, c) => s + c.paidKurus, 0);
  const rate = billed ? Math.round((collected / billed) * 100) : 0;
  const overdueAmt =
    (overdue._sum.amountKurus ?? 0) + (overdue._sum.lateKurus ?? 0) - (overdue._sum.paidKurus ?? 0);
  const occupied = await db.unit.count({ where: { siteId: site.id, status: "occupied" } });

  return (
    <>
      <PageHeader
        kicker={site.organization.name}
        title={site.name}
        description={`${site.district}, ${site.city} · ${site.blocks.length} blok · ATS ${site.atsPrefix}`}
        actions={
          <Link href="/sakin" className="hidden text-sm font-semibold text-clay sm:inline">
            Sakin görünümü için ayrı giriş
          </Link>
        }
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Tahsilat oranı" value={`%${rate}`} hint={`${money(collected)} / ${money(billed)}`} tone={rate >= 75 ? "good" : "warn"} />
        <Stat label="Gecikmiş bakiye" value={money(overdueAmt)} tone={overdueAmt > 0 ? "bad" : "good"} hint="KMK 20 tazminatı dahil" />
        <Stat label="Açık iş" value={String(openWorkCount)} hint="Atanmamışlar dahil" />
        <Stat label="Doluluk" value={`${occupied}/${units}`} hint={`${parcels} kargo · ${visitors} ziyaretçi`} />
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-xl">Açık işler</h2>
            <Link href="/yonetim/talepler" className="text-sm font-semibold text-clay">
              Tümü
            </Link>
          </div>
          <ul className="space-y-3">
            {openWork.map((w) => (
              <li key={w.id} className="flex items-start justify-between gap-3 border-b border-line/70 pb-3 last:border-0">
                <div>
                  <p className="text-sm font-semibold">{w.title}</p>
                  <p className="text-xs text-ink-soft">
                    {w.code} · {w.location} · {w.assigneeName ?? "atanmadı"}
                  </p>
                </div>
                <Pill tone={w.priority === "urgent" || w.priority === "high" ? "bad" : "info"}>
                  {workStatus[w.status]}
                </Pill>
              </li>
            ))}
          </ul>
        </Card>
        <Card>
          <h2 className="font-display text-xl">Bugünün kapısı</h2>
          <p className="mt-2 text-sm text-ink-soft">
            Güvenlik ekranı kargo teslimi, ziyaretçi ve tur noktalarını aynı anda yürütür. PTS reddi
            göstergeye düşer.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
            <Link href="/yonetim/kargo" className="rounded-xl bg-paper-2 px-3 py-3 font-semibold">
              Kargo
            </Link>
            <Link href="/yonetim/ziyaretci" className="rounded-xl bg-paper-2 px-3 py-3 font-semibold">
              Ziyaretçi
            </Link>
            <Link href="/yonetim/gecis" className="rounded-xl bg-paper-2 px-3 py-3 font-semibold">
              Geçiş
            </Link>
            <Link href="/yonetim/tur" className="rounded-xl bg-paper-2 px-3 py-3 font-semibold">
              Tur
            </Link>
          </div>
        </Card>
      </div>
    </>
  );
}
