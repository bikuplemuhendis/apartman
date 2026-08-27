import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { formatTime } from "@/lib/format";
import { PageHeader, Card, Button, Pill } from "@/components/ui";
import { patrolCheckAction } from "@/lib/actions";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["manager", "auditor", "corporate", "security", "field"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const round = await db.patrolRound.findFirst({
    where: { siteId: site.id },
    include: { checks: { orderBy: { dueMinute: "asc" } } },
    orderBy: { startedAt: "desc" },
  });
  return (
    <>
      <PageHeader kicker="Güvenlik" title="Tur kontrol" description="Nokta bazlı tarama. Saha ve güvenlik aynı rotayı görür." />
      {!round ? (
        <Card>Tur yok.</Card>
      ) : (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl">{round.name}</h2>
              <p className="text-sm text-ink-soft">{round.assignee}</p>
            </div>
            <Pill tone="info">{round.status === "active" ? "Aktif" : round.status}</Pill>
          </div>
          <ol className="mt-5 space-y-3">
            {round.checks.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-3">
                <div>
                  <p className="font-semibold">{c.point}</p>
                  <p className="text-xs text-ink-soft">
                    {c.dueMinute}. dk {c.checkedAt ? `· ${formatTime(c.checkedAt)}` : ""}
                  </p>
                </div>
                {c.checkedAt ? (
                  <Pill tone="good">Ok</Pill>
                ) : (
                  <form action={patrolCheckAction}>
                    <input type="hidden" name="id" value={c.id} />
                    <Button type="submit" className="py-1.5 text-xs">
                      Tara
                    </Button>
                  </form>
                )}
              </li>
            ))}
          </ol>
        </Card>
      )}
    </>
  );
}
