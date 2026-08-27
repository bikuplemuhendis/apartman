import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { money, formatDate } from "@/lib/format";
import { PageHeader, Card, DataList, Pill } from "@/components/ui";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["manager", "auditor", "corporate"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const cases = await db.enforcementCase.findMany({
    where: { siteId: site.id },
    orderBy: { openedAt: "desc" },
  });
  return (
    <>
      <PageHeader kicker="Finans" title="İcra takibi" description="Ödeme emri ve haciz aşamaları. Avukat dosyası demo." />
      <Card>
        <DataList
          mobileTitle="borclu"
          columns={[
            { key: "borclu", label: "Borçlu" },
            { key: "daire", label: "Daire" },
            { key: "tutar", label: "Tutar", align: "right" },
            { key: "asama", label: "Aşama" },
            { key: "tarih", label: "Açılış" },
            { key: "not", label: "Not" },
          ]}
          rows={cases.map((c) => ({
            id: c.id,
            borclu: c.debtorName,
            daire: c.unitLabel,
            tutar: money(c.amountKurus),
            asama: <Pill tone={c.stage === "haciz" ? "bad" : "warn"}>{c.stage}</Pill>,
            tarih: formatDate(c.openedAt),
            not: c.note ?? "—",
          }))}
        />
      </Card>
    </>
  );
}
