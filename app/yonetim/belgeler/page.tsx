import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { PageHeader, Card, DataList } from "@/components/ui";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["manager", "auditor", "corporate"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const docs = await db.document.findMany({
    where: { siteId: site.id },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <PageHeader kicker="Yaşam" title="Belgeler" description="Yönetim planı, tutanak, poliçe. Malikler sakin panelinden görür." />
      <Card>
        <DataList
          mobileTitle="ad"
          columns={[
            { key: "ad", label: "Belge" },
            { key: "kategori", label: "Kategori" },
            { key: "boyut", label: "Boyut" },
            { key: "tarih", label: "Tarih" },
          ]}
          rows={docs.map((d) => ({
            id: d.id,
            ad: d.title,
            kategori: d.category,
            boyut: d.sizeLabel,
            tarih: formatDate(d.createdAt),
          }))}
        />
      </Card>
    </>
  );
}
