import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { PageHeader, Card, DataList, Pill } from "@/components/ui";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["manager", "auditor", "corporate"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const items = await db.stockItem.findMany({ where: { siteId: site.id } });
  return (
    <>
      <PageHeader kicker="Operasyon" title="Stok" description="Minimum eşik altı kalemler turuncu." />
      <Card>
        <DataList
          mobileTitle="ad"
          columns={[
            { key: "ad", label: "Kalem" },
            { key: "sku", label: "SKU" },
            { key: "miktar", label: "Miktar" },
            { key: "yer", label: "Yer" },
            { key: "durum", label: "" },
          ]}
          rows={items.map((i) => ({
            id: i.id,
            ad: i.name,
            sku: i.sku,
            miktar: `${i.quantity} ${i.unit}`,
            yer: i.location,
            durum: <Pill tone={i.quantity <= i.minQty ? "bad" : "good"}>{i.quantity <= i.minQty ? "Kritik" : "Yeterli"}</Pill>,
          }))}
        />
      </Card>
    </>
  );
}
