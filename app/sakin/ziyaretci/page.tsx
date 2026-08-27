import { requireRole } from "@/lib/auth";
import { loadResidentHome } from "@/lib/context";
import { Button, Card, Field, inputClass, Pill } from "@/components/ui";
import { inviteVisitorAction } from "@/lib/actions";
import { visitorStatus } from "@/lib/labels";
import { formatDate } from "@/lib/format";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["resident"]);
  const home = await loadResidentHome(user);
  if (!home) redirect("/giris");
  return (
    <div className="space-y-4">
      <h1 className="font-display text-3xl">Ziyaretçi</h1>
      <Card>
        <form action={inviteVisitorAction} className="space-y-2">
          <Field label="Ad">
            <input name="name" className={inputClass} required />
          </Field>
          <Field label="Amaç">
            <input name="purpose" className={inputClass} defaultValue="Misafir" />
          </Field>
          <Field label="Plaka">
            <input name="plate" className={inputClass} />
          </Field>
          <Button type="submit" className="w-full">
            Davet oluştur
          </Button>
        </form>
      </Card>
      {home.unit.visitors.map((v) => (
        <Card key={v.id}>
          <div className="flex justify-between">
            <p className="font-semibold">{v.name}</p>
            <Pill>{visitorStatus[v.status]}</Pill>
          </div>
          <p className="text-sm text-ink-soft">
            {v.purpose} · {formatDate(v.expectedAt, true)}
          </p>
        </Card>
      ))}
    </div>
  );
}
