import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { money, periodLabel } from "@/lib/format";
import { chargeStatus } from "@/lib/labels";
import { PageHeader, Card, DataList, Pill, Stat } from "@/components/ui";
import { redirect } from "next/navigation";

function tone(status: string) {
  if (status === "paid") return "good" as const;
  if (status === "overdue") return "bad" as const;
  return "warn" as const;
}

export default async function Page() {
  const user = await requireRole(["manager", "auditor", "corporate"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const charges = await db.charge.findMany({
    where: { siteId: site.id },
    include: { unit: { include: { block: true } } },
    orderBy: [{ period: "desc" }, { unit: { number: "asc" } }],
  });
  const open = charges.filter((c) => c.status !== "paid");
  const openSum = open.reduce((s, c) => s + c.amountKurus + c.lateKurus - c.paidKurus, 0);

  return (
    <>
      <PageHeader
        kicker="Finans"
        title="Aidat takibi"
        description={`Dağıtım: ${site.duesMethod === "equal" ? "eşit pay" : "arsa payı"} · gecikme %${site.lateFeeRate}/ay`}
      />
      <div className="mb-4 grid grid-cols-2 gap-3">
        <Stat label="Açık borç" value={money(openSum)} tone="warn" />
        <Stat label="Kayıt" value={String(charges.length)} hint="Son üç dönem" />
      </div>
      <Card>
        <DataList
          mobileTitle="daire"
          columns={[
            { key: "daire", label: "Daire" },
            { key: "donem", label: "Dönem" },
            { key: "kalem", label: "Kalem" },
            { key: "tutar", label: "Tutar", align: "right" },
            { key: "durum", label: "Durum" },
          ]}
          rows={charges.map((c) => ({
            id: c.id,
            daire: `${c.unit.block.name}-${c.unit.number}`,
            donem: periodLabel(c.period),
            kalem: c.title,
            tutar: money(c.amountKurus + c.lateKurus - c.paidKurus),
            durum: <Pill tone={tone(c.status)}>{chargeStatus[c.status]}</Pill>,
          }))}
        />
      </Card>
    </>
  );
}
