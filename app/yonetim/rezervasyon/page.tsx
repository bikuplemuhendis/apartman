import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { formatDate, money } from "@/lib/format";
import { reservationStatus } from "@/lib/labels";
import { PageHeader, Card, DataList, Pill, Button } from "@/components/ui";
import { decideReservationAction } from "@/lib/actions";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["manager", "corporate"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const amenities = await db.amenity.findMany({
    where: { siteId: site.id },
    include: { reservations: { orderBy: { startsAt: "desc" } } },
  });
  const rows = amenities.flatMap((a) =>
    a.reservations.map((r) => ({ amenity: a, r })),
  );
  return (
    <>
      <PageHeader kicker="Yaşam" title="Rezervasyon" description="Ortak alan kriterleri, onay ve iptal." />
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {amenities.map((a) => (
          <Card key={a.id}>
            <p className="font-display text-lg">{a.name}</p>
            <p className="text-xs text-ink-soft">
              {a.slotMinutes} dk · {a.capacity} kişi
              {a.feeKurus ? ` · ${money(a.feeKurus)}` : ""}
            </p>
          </Card>
        ))}
      </div>
      <Card>
        <DataList
          mobileTitle="tesis"
          columns={[
            { key: "tesis", label: "Tesis" },
            { key: "sakin", label: "Sakin" },
            { key: "zaman", label: "Zaman" },
            { key: "durum", label: "Durum" },
            { key: "aksiyon", label: "" },
          ]}
          rows={rows.map(({ amenity, r }) => ({
            id: r.id,
            tesis: amenity.name,
            sakin: `${r.personName} · ${r.unitLabel}`,
            zaman: `${formatDate(r.startsAt, true)}`,
            durum: (
              <Pill tone={r.status === "confirmed" ? "good" : r.status === "pending" ? "warn" : "neutral"}>
                {reservationStatus[r.status]}
              </Pill>
            ),
            aksiyon:
              r.status === "pending" ? (
                <div className="flex gap-1">
                  <form action={decideReservationAction}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="status" value="confirmed" />
                    <Button className="py-1 text-xs">Onayla</Button>
                  </form>
                  <form action={decideReservationAction}>
                    <input type="hidden" name="id" value={r.id} />
                    <input type="hidden" name="status" value="cancelled" />
                    <Button variant="ghost" className="py-1 text-xs">
                      Reddet
                    </Button>
                  </form>
                </div>
              ) : (
                "—"
              ),
          }))}
        />
      </Card>
    </>
  );
}
