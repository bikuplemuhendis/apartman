import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { visitorStatus } from "@/lib/labels";
import { PageHeader, Card, DataList, Pill, Button } from "@/components/ui";
import { visitorGateAction } from "@/lib/actions";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["manager", "security", "corporate"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const visitors = await db.visitor.findMany({
    where: { siteId: site.id },
    include: { unit: { include: { block: true } } },
    orderBy: { expectedAt: "desc" },
  });
  return (
    <>
      <PageHeader kicker="Yaşam" title="Ziyaretçi" description="Davet, giriş-çıkış, plaka." />
      <Card>
        <DataList
          mobileTitle="ad"
          columns={[
            { key: "ad", label: "Ziyaretçi" },
            { key: "ev", label: "Ev sahibi" },
            { key: "amac", label: "Amaç" },
            { key: "zaman", label: "Zaman" },
            { key: "durum", label: "Durum" },
            { key: "aksiyon", label: "" },
          ]}
          rows={visitors.map((v) => ({
            id: v.id,
            ad: `${v.name}${v.plate ? ` · ${v.plate}` : ""}`,
            ev: `${v.hostName} · ${v.unit.block.name}-${v.unit.number}`,
            amac: v.purpose,
            zaman: formatDate(v.expectedAt, true),
            durum: <Pill tone={v.status === "inside" ? "info" : v.status === "left" ? "good" : "warn"}>{visitorStatus[v.status]}</Pill>,
            aksiyon:
              v.status === "expected" || v.status === "inside" ? (
                <form action={visitorGateAction}>
                  <input type="hidden" name="id" value={v.id} />
                  <input type="hidden" name="action" value={v.status === "expected" ? "enter" : "leave"} />
                  <Button className="py-1 text-xs">{v.status === "expected" ? "Giriş" : "Çıkış"}</Button>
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
