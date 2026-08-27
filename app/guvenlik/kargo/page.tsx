import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { Button, Card, Field, inputClass, Pill } from "@/components/ui";
import { parcelAction } from "@/lib/actions";
import { formatDate } from "@/lib/format";
import { parcelStatus } from "@/lib/labels";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["security", "manager"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const [parcels, units] = await Promise.all([
    db.parcel.findMany({
      where: { siteId: site.id },
      include: { unit: { include: { block: true } } },
      orderBy: { arrivedAt: "desc" },
    }),
    db.unit.findMany({
      where: { siteId: site.id },
      include: { block: true },
      orderBy: [{ block: { name: "asc" } }, { number: "asc" }],
    }),
  ]);
  return (
    <div className="space-y-3">
      <h1 className="font-display text-3xl">Kargo</h1>
      <Card>
        <form action={parcelAction} className="space-y-2">
          <input type="hidden" name="action" value="receive" />
          <Field label="Daire">
            <select name="unitId" className={inputClass} required>
              {units.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.block.name}-{u.number}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Firma">
            <input name="carrier" className={inputClass} defaultValue="Yurtiçi Kargo" />
          </Field>
          <Field label="Alıcı">
            <input name="recipient" className={inputClass} required />
          </Field>
          <Field label="Takip no">
            <input name="trackingNo" className={inputClass} />
          </Field>
          <Button type="submit" className="w-full">
            Kapıya al
          </Button>
        </form>
      </Card>
      {parcels.map((p) => (
        <Card key={p.id}>
          <div className="flex justify-between">
            <p className="font-semibold">{p.recipient}</p>
            <Pill>{parcelStatus[p.status]}</Pill>
          </div>
          <p className="text-sm text-ink-soft">
            {p.unit.block.name}-{p.unit.number} · {p.carrier} · {formatDate(p.arrivedAt, true)}
          </p>
          {p.status !== "delivered" ? (
            <form action={parcelAction} className="mt-3">
              <input type="hidden" name="id" value={p.id} />
              <input type="hidden" name="action" value="deliver" />
              <Button type="submit" className="w-full">
                Teslim et
              </Button>
            </form>
          ) : null}
        </Card>
      ))}
    </div>
  );
}
