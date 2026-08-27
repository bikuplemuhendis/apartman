import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { money } from "@/lib/format";
import { PageHeader, Card, DataList, Pill } from "@/components/ui";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["manager", "auditor", "corporate"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const vendors = await db.vendor.findMany({
    where: { siteId: site.id },
    orderBy: { name: "asc" },
  });
  return (
    <>
      <PageHeader kicker="Finans" title="Cari hesaplar" description="Tedarikçi bakiyesi. Eksi bakiye alacak anlamına gelir." />
      <Card>
        <DataList
          mobileTitle="ad"
          columns={[
            { key: "ad", label: "Firma" },
            { key: "kategori", label: "Kategori" },
            { key: "telefon", label: "Telefon" },
            { key: "bakiye", label: "Bakiye", align: "right" },
            { key: "durum", label: "" },
          ]}
          rows={vendors.map((v) => ({
            id: v.id,
            ad: v.name,
            kategori: v.category,
            telefon: v.phone ?? "—",
            bakiye: money(v.balanceKurus),
            durum: <Pill tone={v.balanceKurus >= 0 ? "warn" : "good"}>{v.balanceKurus >= 0 ? "Borçluyuz" : "Alacaklıyız"}</Pill>,
          }))}
        />
      </Card>
    </>
  );
}
