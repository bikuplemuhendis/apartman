import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { PageHeader, Card, DataList, Pill } from "@/components/ui";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["manager", "security", "corporate"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const events = await db.accessEvent.findMany({
    where: { siteId: site.id },
    orderBy: { at: "desc" },
  });
  return (
    <>
      <PageHeader
        kicker="Güvenlik"
        title="Geçiş kontrol"
        description="PTS, kart, QR ve kayıtlı ziyaret. Donanım olayları bu deftere düşer."
      />
      <Card>
        <DataList
          mobileTitle="kim"
          columns={[
            { key: "zaman", label: "Zaman" },
            { key: "kapi", label: "Kapı" },
            { key: "yontem", label: "Yöntem" },
            { key: "kim", label: "Kişi / plaka" },
            { key: "sonuc", label: "Sonuç" },
          ]}
          rows={events.map((e) => ({
            id: e.id,
            zaman: formatDate(e.at, true),
            kapi: e.gate,
            yontem: e.method,
            kim: `${e.subject}${e.plate ? ` · ${e.plate}` : ""}`,
            sonuc: <Pill tone={e.result === "izin" ? "good" : "bad"}>{e.result === "izin" ? "İzin" : "Red"}</Pill>,
          }))}
        />
      </Card>
    </>
  );
}
