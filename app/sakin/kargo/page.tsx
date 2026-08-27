import { requireRole } from "@/lib/auth";
import { loadResidentHome } from "@/lib/context";
import { formatDate } from "@/lib/format";
import { parcelStatus } from "@/lib/labels";
import { Button, Card, Pill } from "@/components/ui";
import { parcelAction } from "@/lib/actions";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["resident"]);
  const home = await loadResidentHome(user);
  if (!home) redirect("/giris");
  return (
    <div className="space-y-3">
      <h1 className="font-display text-3xl">Kargo</h1>
      {home.unit.parcels.map((p) => (
        <Card key={p.id}>
          <div className="flex justify-between">
            <p className="font-semibold">{p.carrier}</p>
            <Pill tone={p.status === "delivered" ? "good" : "warn"}>{parcelStatus[p.status]}</Pill>
          </div>
          <p className="text-sm text-ink-soft">{p.trackingNo}</p>
          <p className="text-xs text-ink-soft">{formatDate(p.arrivedAt, true)}</p>
          {p.status !== "delivered" ? (
            <form action={parcelAction} className="mt-3">
              <input type="hidden" name="id" value={p.id} />
              <input type="hidden" name="action" value="deliver" />
              <Button type="submit" className="w-full">
                Teslim aldım
              </Button>
            </form>
          ) : null}
        </Card>
      ))}
    </div>
  );
}
