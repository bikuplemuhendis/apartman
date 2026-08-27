import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { parcelStatus } from "@/lib/labels";
import { PageHeader, Card, DataList, Pill, Button } from "@/components/ui";
import { parcelAction } from "@/lib/actions";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["manager", "security", "corporate"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const parcels = await db.parcel.findMany({
    where: { siteId: site.id },
    include: { unit: { include: { block: true } } },
    orderBy: { arrivedAt: "desc" },
  });
  return (
    <>
      <PageHeader kicker="Yaşam" title="Kargo" description="Kapı teslimi, bildirim, sakin teslimi." />
      <Card>
        <DataList
          mobileTitle="alici"
          columns={[
            { key: "alici", label: "Alıcı" },
            { key: "daire", label: "Daire" },
            { key: "firma", label: "Firma" },
            { key: "gelis", label: "Geliş" },
            { key: "durum", label: "Durum" },
            { key: "aksiyon", label: "" },
          ]}
          rows={parcels.map((p) => ({
            id: p.id,
            alici: p.recipient,
            daire: `${p.unit.block.name}-${p.unit.number}`,
            firma: p.carrier,
            gelis: formatDate(p.arrivedAt, true),
            durum: <Pill tone={p.status === "delivered" ? "good" : "warn"}>{parcelStatus[p.status]}</Pill>,
            aksiyon:
              p.status !== "delivered" ? (
                <form action={parcelAction}>
                  <input type="hidden" name="id" value={p.id} />
                  <input type="hidden" name="action" value="deliver" />
                  <Button className="py-1 text-xs">Teslim</Button>
                </form>
              ) : (
                "—"
              ),
          }))}
        />
      </Card>
    </>
  );
}
