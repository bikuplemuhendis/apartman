import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { formatDate, money } from "@/lib/format";
import { PageHeader, Card, DataList, Pill } from "@/components/ui";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["manager", "auditor", "corporate"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const contracts = await db.contract.findMany({
    where: { siteId: site.id },
    orderBy: { endsAt: "asc" },
  });
  return (
    <>
      <PageHeader kicker="Sistem" title="Sözleşmeler" description="Cari hizmet ve kira sözleşmeleri." />
      <Card>
        <DataList
          mobileTitle="ad"
          columns={[
            { key: "ad", label: "Sözleşme" },
            { key: "taraf", label: "Karşı taraf" },
            { key: "tutar", label: "Bedel", align: "right" },
            { key: "bitis", label: "Bitiş" },
            { key: "durum", label: "Durum" },
          ]}
          rows={contracts.map((c) => ({
            id: c.id,
            ad: c.title,
            taraf: c.counterparty,
            tutar: money(c.amountKurus),
            bitis: formatDate(c.endsAt),
            durum: (
              <Pill tone={c.status === "active" ? "good" : "warn"}>
                {c.status === "active" ? "Yürürlükte" : "Süresi doluyor"}
              </Pill>
            ),
          }))}
        />
      </Card>
    </>
  );
}
