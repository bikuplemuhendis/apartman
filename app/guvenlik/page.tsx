import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { Card, Pill } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function Page() {
  const user = await requireRole(["security", "manager"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const [visitors, parcels, events, round] = await Promise.all([
    db.visitor.findMany({
      where: { siteId: site.id, status: { in: ["expected", "inside"] } },
      include: { unit: { include: { block: true } } },
    }),
    db.parcel.findMany({
      where: { siteId: site.id, status: { in: ["at_gate", "notified"] } },
      include: { unit: { include: { block: true } } },
    }),
    db.accessEvent.findMany({ where: { siteId: site.id }, orderBy: { at: "desc" }, take: 5 }),
    db.patrolRound.findFirst({
      where: { siteId: site.id },
      include: { checks: true },
      orderBy: { startedAt: "desc" },
    }),
  ]);
  const pendingChecks = round?.checks.filter((c) => !c.checkedAt).length ?? 0;

  return (
    <div className="space-y-3">
      <h1 className="font-display text-3xl">Kapı</h1>
      <div className="grid grid-cols-3 gap-2">
        <Card>
          <p className="text-[11px] uppercase tracking-[0.12em] text-ink-soft">Ziyaretçi</p>
          <p className="font-display text-2xl">{visitors.length}</p>
        </Card>
        <Card>
          <p className="text-[11px] uppercase tracking-[0.12em] text-ink-soft">Kargo</p>
          <p className="font-display text-2xl">{parcels.length}</p>
        </Card>
        <Card>
          <p className="text-[11px] uppercase tracking-[0.12em] text-ink-soft">Tur</p>
          <p className="font-display text-2xl">{pendingChecks}</p>
        </Card>
      </div>
      <Card>
        <h2 className="font-semibold">Beklenen / içeride</h2>
        <ul className="mt-2 space-y-2 text-sm">
          {visitors.map((v) => (
            <li key={v.id} className="flex justify-between">
              <span>
                {v.name} · {v.unit.block.name}-{v.unit.number}
              </span>
              <Pill>{v.status === "inside" ? "İçeride" : "Bekleniyor"}</Pill>
            </li>
          ))}
        </ul>
        <Link href="/guvenlik/ziyaretci" className="mt-3 inline-block text-sm font-semibold text-clay">
          Ziyaretçi defteri
        </Link>
      </Card>
      <Card>
        <h2 className="font-semibold">Son geçişler</h2>
        <ul className="mt-2 space-y-1 text-xs text-ink-soft">
          {events.map((e) => (
            <li key={e.id}>
              {formatDate(e.at, true)} · {e.method} · {e.subject} · {e.result}
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
