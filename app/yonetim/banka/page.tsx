import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { money, formatDate } from "@/lib/format";
import { PageHeader, Card, DataList, Stat } from "@/components/ui";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["manager", "auditor", "corporate"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const payments = await db.payment.findMany({
    where: { siteId: site.id },
    include: { charge: { include: { unit: { include: { block: true } } } } },
    orderBy: { paidAt: "desc" },
  });
  const sum = payments.reduce((s, p) => s + p.amountKurus, 0);

  return (
    <>
      <PageHeader
        kicker="Finans"
        title="Banka ve tahsilat"
        description={`IBAN ${site.iban} · ödemeler onay beklemeden eşleşir (demo).`}
      />
      <Stat label="Dönem tahsilatı" value={money(sum)} hint="Kart + EFT" tone="good" />
      <div className="mt-4">
        <Card>
          <DataList
            mobileTitle="ref"
            columns={[
              { key: "tarih", label: "Tarih" },
              { key: "kanal", label: "Kanal" },
              { key: "ref", label: "Referans" },
              { key: "daire", label: "Daire" },
              { key: "tutar", label: "Tutar", align: "right" },
            ]}
            rows={payments.map((p) => ({
              id: p.id,
              tarih: formatDate(p.paidAt, true),
              kanal: `${p.method === "card" ? "Kart" : "EFT"} · ${p.channel}`,
              ref: p.reference ?? "—",
              daire: p.charge ? `${p.charge.unit.block.name}-${p.charge.unit.number}` : "—",
              tutar: money(p.amountKurus),
            }))}
          />
        </Card>
      </div>
    </>
  );
}
