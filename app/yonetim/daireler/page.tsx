import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { PageHeader, Card, DataList, Pill } from "@/components/ui";
import { occupancyRole } from "@/lib/labels";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["manager", "auditor", "corporate"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const units = await db.unit.findMany({
    where: { siteId: site.id },
    include: {
      block: true,
      occupancies: { where: { isPrimary: true }, include: { person: true } },
    },
    orderBy: [{ block: { name: "asc" } }, { number: "asc" }],
  });

  return (
    <>
      <PageHeader
        kicker="CRM"
        title="Daireler"
        description="Bağımsız bölüm, m², arsa payı ve ATS tahsilat kodu."
      />
      <Card>
        <DataList
          mobileTitle="daire"
          columns={[
            { key: "daire", label: "Daire" },
            { key: "sakin", label: "Sakin" },
            { key: "rol", label: "Rol" },
            { key: "m2", label: "m²", align: "right" },
            { key: "ats", label: "ATS" },
            { key: "durum", label: "Durum" },
          ]}
          rows={units.map((u) => {
            const occ = u.occupancies[0];
            return {
              id: u.id,
              daire: `${u.block.name}-${u.number}`,
              sakin: occ?.person.fullName ?? "—",
              rol: occ ? occupancyRole[occ.role] : "Boş",
              m2: `${u.sqm} m²`,
              ats: u.atsCode,
              durum: <Pill tone={u.status === "occupied" ? "good" : "warn"}>{u.status === "occupied" ? "Dolu" : "Boş"}</Pill>,
            };
          })}
        />
      </Card>
    </>
  );
}
