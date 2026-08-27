import { requireRole } from "@/lib/auth";
import { loadResidentHome } from "@/lib/context";
import { Card, Pill } from "@/components/ui";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["resident"]);
  const home = await loadResidentHome(user);
  if (!home) redirect("/giris");
  return (
    <div className="space-y-3">
      <h1 className="font-display text-3xl">Araçlarım</h1>
      {home.unit.vehicles.length === 0 ? (
        <Card>Bu daireye tanımlı araç yok.</Card>
      ) : (
        home.unit.vehicles.map((v) => (
          <Card key={v.id}>
            <div className="flex justify-between">
              <p className="font-display text-2xl">{v.plate}</p>
              <Pill tone={v.authorized ? "good" : "bad"}>{v.authorized ? "PTS açık" : "Kapalı"}</Pill>
            </div>
            <p className="text-sm text-ink-soft">
              {v.brand} · {v.color} · {v.stickerNo}
            </p>
          </Card>
        ))
      )}
    </div>
  );
}
