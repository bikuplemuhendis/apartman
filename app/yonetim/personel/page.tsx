import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { PageHeader, Card, DataList, Pill } from "@/components/ui";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["manager", "auditor", "corporate"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const staff = await db.staffMember.findMany({ where: { siteId: site.id } });
  return (
    <>
      <PageHeader kicker="Operasyon" title="Personel" description="Vardiya ve görev. Bordro modülü kurumsal katmanda gösterilir." />
      <Card>
        <DataList
          mobileTitle="ad"
          columns={[
            { key: "ad", label: "Ad" },
            { key: "rol", label: "Görev" },
            { key: "vardiya", label: "Vardiya" },
            { key: "telefon", label: "Telefon" },
            { key: "durum", label: "Durum" },
          ]}
          rows={staff.map((s) => ({
            id: s.id,
            ad: s.name,
            rol: s.role,
            vardiya: s.shift,
            telefon: s.phone,
            durum: (
              <Pill tone={s.status === "on_duty" ? "good" : "neutral"}>
                {s.status === "on_duty" ? "Görevde" : "Kapalı"}
              </Pill>
            ),
          }))}
        />
      </Card>
    </>
  );
}
