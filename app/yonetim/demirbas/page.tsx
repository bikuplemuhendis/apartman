import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { PageHeader, Card, DataList, Pill } from "@/components/ui";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["manager", "auditor", "corporate", "field"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const assets = await db.asset.findMany({ where: { siteId: site.id }, orderBy: { name: "asc" } });
  return (
    <>
      <PageHeader kicker="Operasyon" title="Bakım ve demirbaş" description="Periyodik bakım, arıza geçmişine bağlanır." />
      <Card>
        <DataList
          mobileTitle="ad"
          columns={[
            { key: "ad", label: "Demirbaş" },
            { key: "yer", label: "Yer" },
            { key: "bakim", label: "Sonraki bakım" },
            { key: "durum", label: "Durum" },
          ]}
          rows={assets.map((a) => ({
            id: a.id,
            ad: a.name,
            yer: `${a.category} · ${a.location}`,
            bakim: a.nextServiceAt ? formatDate(a.nextServiceAt) : "—",
            durum: <Pill tone={a.status === "ok" ? "good" : "warn"}>{a.status === "ok" ? "Uygun" : "Dikkat"}</Pill>,
          }))}
        />
      </Card>
    </>
  );
}
