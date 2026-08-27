import { requireRole } from "@/lib/auth";
import { loadResidentHome } from "@/lib/context";
import { occupancyRole } from "@/lib/labels";
import { logoutAction } from "@/lib/actions";
import { Button, Card } from "@/components/ui";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["resident"]);
  const home = await loadResidentHome(user);
  if (!home) redirect("/giris");
  return (
    <div className="space-y-3">
      <h1 className="font-display text-3xl">Profil</h1>
      <Card>
        <p className="font-display text-2xl">{home.person.fullName}</p>
        <p className="text-sm text-ink-soft">{occupancyRole[home.role]}</p>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt>Telefon</dt>
            <dd>{home.person.phone}</dd>
          </div>
          <div className="flex justify-between">
            <dt>E-posta</dt>
            <dd>{home.person.email}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Daire</dt>
            <dd>
              {home.unit.block.name}-{home.unit.number}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt>m²</dt>
            <dd>{home.unit.sqm}</dd>
          </div>
        </dl>
        <form action={logoutAction} className="mt-6">
          <Button variant="ghost" type="submit" className="w-full">
            Çıkış
          </Button>
        </form>
      </Card>
    </div>
  );
}
