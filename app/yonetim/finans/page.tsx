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
  const entries = await db.ledgerEntry.findMany({
    where: { siteId: site.id },
    orderBy: { date: "desc" },
  });
  const debit = entries.reduce((s, e) => s + e.debitKurus, 0);
  const credit = entries.reduce((s, e) => s + e.creditKurus, 0);

  return (
    <>
      <PageHeader kicker="Finans" title="Muhasebe" description="Tek düzen hesap planı fişleri. Mizan özeti." />
      <div className="mb-4 grid grid-cols-2 gap-3">
        <Stat label="Borç toplam" value={money(debit)} />
        <Stat label="Alacak toplam" value={money(credit)} />
      </div>
      <Card>
        <DataList
          mobileTitle="memo"
          columns={[
            { key: "tarih", label: "Tarih" },
            { key: "fis", label: "Fiş" },
            { key: "hesap", label: "Hesap" },
            { key: "memo", label: "Açıklama" },
            { key: "borc", label: "Borç", align: "right" },
            { key: "alacak", label: "Alacak", align: "right" },
          ]}
          rows={entries.map((e) => ({
            id: e.id,
            tarih: formatDate(e.date),
            fis: e.voucherNo,
            hesap: e.account,
            memo: e.memo,
            borc: e.debitKurus ? money(e.debitKurus) : "—",
            alacak: e.creditKurus ? money(e.creditKurus) : "—",
          }))}
        />
      </Card>
    </>
  );
}
