import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { money, formatDate } from "@/lib/format";
import { PageHeader, Card, DataList } from "@/components/ui";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["manager", "auditor", "corporate"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const meters = await db.meter.findMany({
    where: { siteId: site.id },
    include: { unit: { include: { block: true } }, readings: { orderBy: { readAt: "desc" }, take: 1 } },
  });
  return (
    <>
      <PageHeader kicker="Operasyon" title="Sayaç" description="Tüketim farkı faturalanır. Uzaktan okuma demo kaydı." />
      <Card>
        <DataList
          mobileTitle="yer"
          columns={[
            { key: "yer", label: "Yer" },
            { key: "tur", label: "Tür" },
            { key: "seri", label: "Seri" },
            { key: "okuma", label: "Son endeks" },
            { key: "fatura", label: "Son fatura", align: "right" },
          ]}
          rows={meters.map((m) => {
            const r = m.readings[0];
            return {
              id: m.id,
              yer: m.unit ? `${m.unit.block.name}-${m.unit.number}` : m.location,
              tur: m.kind,
              seri: m.serial,
              okuma: r ? `${r.reading} · ${formatDate(r.readAt)}` : "—",
              fatura: r ? money(r.billedKurus) : "—",
            };
          })}
        />
      </Card>
    </>
  );
}
