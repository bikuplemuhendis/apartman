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
  const people = await db.occupancy.findMany({
    where: { unit: { siteId: site.id } },
    include: { person: true, unit: { include: { block: true } } },
    orderBy: { person: { fullName: "asc" } },
  });

  return (
    <>
      <PageHeader kicker="CRM" title="Sakinler" description="Kat maliki ve kiracı ayrımı, iletişim." />
      <Card>
        <DataList
          mobileTitle="ad"
          columns={[
            { key: "ad", label: "Ad" },
            { key: "daire", label: "Daire" },
            { key: "rol", label: "Rol" },
            { key: "telefon", label: "Telefon" },
            { key: "eposta", label: "E-posta" },
          ]}
          rows={people.map((o) => ({
            id: o.id,
            ad: o.person.fullName,
            daire: `${o.unit.block.name}-${o.unit.number}`,
            rol: (
              <Pill tone={o.role === "owner" ? "info" : "warn"}>{occupancyRole[o.role]}</Pill>
            ),
            telefon: o.person.phone ?? "—",
            eposta: o.person.email ?? "—",
          }))}
        />
      </Card>
    </>
  );
}
