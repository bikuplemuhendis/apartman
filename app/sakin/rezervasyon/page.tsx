import { requireRole } from "@/lib/auth";
import { currentSiteId } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate, money } from "@/lib/format";
import { reservationStatus } from "@/lib/labels";
import { Button, Card, Field, inputClass, Pill } from "@/components/ui";
import { createReservationAction } from "@/lib/actions";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["resident"]);
  const siteId = await currentSiteId(user);
  if (!siteId) redirect("/giris");
  const amenities = await db.amenity.findMany({
    where: { siteId },
    include: { reservations: { orderBy: { startsAt: "desc" }, take: 8 } },
  });
  return (
    <div className="space-y-4">
      <h1 className="font-display text-3xl">Tesisler</h1>
      {amenities.map((a) => (
        <Card key={a.id}>
          <h2 className="font-display text-xl">{a.name}</h2>
          <p className="text-sm text-ink-soft">
            {a.slotMinutes} dk · {a.capacity} kişi {a.feeKurus ? `· ${money(a.feeKurus)}` : ""}
          </p>
          {a.rules ? <p className="mt-1 text-xs text-ink-soft">{a.rules}</p> : null}
          <form action={createReservationAction} className="mt-3 space-y-2">
            <input type="hidden" name="amenityId" value={a.id} />
            <Field label="Başlangıç">
              <input name="startsAt" type="datetime-local" className={inputClass} required />
            </Field>
            <Field label="Not">
              <input name="note" className={inputClass} />
            </Field>
            <Button type="submit" className="w-full">
              {a.kind === "misafirhane" ? "Onaya gönder" : "Rezerve et"}
            </Button>
          </form>
          <ul className="mt-3 space-y-1 text-xs text-ink-soft">
            {a.reservations.slice(0, 3).map((r) => (
              <li key={r.id} className="flex justify-between">
                <span>
                  {r.unitLabel} · {formatDate(r.startsAt, true)}
                </span>
                <Pill tone={r.status === "confirmed" ? "good" : "warn"}>{reservationStatus[r.status]}</Pill>
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}
