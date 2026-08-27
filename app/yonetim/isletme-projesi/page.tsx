import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { money } from "@/lib/format";
import { PageHeader, Card, Pill } from "@/components/ui";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["manager", "auditor", "corporate"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const plan = await db.operatingPlan.findFirst({
    where: { siteId: site.id },
    include: { lines: true },
    orderBy: { year: "desc" },
  });

  return (
    <>
      <PageHeader
        kicker="Finans"
        title="İşletme projesi"
        description="Yıllık bütçe kalemleri. Aidat bu dağıtımdan üretilir."
      />
      {!plan ? (
        <Card>Henüz işletme projesi yok.</Card>
      ) : (
        <Card>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-2xl">{plan.title}</h2>
            <Pill tone="good">{plan.status === "approved" ? "Kabul edildi" : plan.status}</Pill>
          </div>
          <p className="mt-1 text-sm text-ink-soft">{plan.notes}</p>
          <p className="mt-4 font-display text-3xl">{money(plan.totalKurus)}</p>
          <ul className="mt-6 space-y-2">
            {plan.lines.map((l) => (
              <li key={l.id} className="flex items-center justify-between border-b border-line py-2 text-sm">
                <span>
                  {l.name}
                  <span className="ml-2 text-xs text-ink-soft">{l.category}</span>
                </span>
                <span className="font-semibold">{money(l.amountKurus)}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
