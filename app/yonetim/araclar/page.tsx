import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { PageHeader, Card, DataList, Pill } from "@/components/ui";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["manager", "security", "corporate"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const vehicles = await db.vehicle.findMany({
    where: { siteId: site.id },
    include: { unit: { include: { block: true } } },
    orderBy: { plate: "asc" },
  });
  return (
    <>
      <PageHeader kicker="CRM" title="Araçlar" description="Sticker, PTS yetkisi, elektrikli ayırımı." />
      <Card>
        <DataList
          mobileTitle="plaka"
          columns={[
            { key: "plaka", label: "Plaka" },
            { key: "arac", label: "Araç" },
            { key: "daire", label: "Daire" },
            { key: "sticker", label: "Sticker" },
            { key: "yetki", label: "PTS" },
          ]}
          rows={vehicles.map((v) => ({
            id: v.id,
            plaka: v.plate,
            arac: `${v.brand} · ${v.color}`,
            daire: v.unit ? `${v.unit.block.name}-${v.unit.number}` : "—",
            sticker: v.stickerNo ?? "—",
            yetki: <Pill tone={v.authorized ? "good" : "bad"}>{v.authorized ? "Yetkili" : "Kapalı"}</Pill>,
          }))}
        />
      </Card>
    </>
  );
}
