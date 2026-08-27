import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { Button, Card, Field, inputClass, Pill } from "@/components/ui";
import { inviteVisitorAction, visitorGateAction } from "@/lib/actions";
import { formatDate } from "@/lib/format";
import { visitorStatus } from "@/lib/labels";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["security", "manager"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const visitors = await db.visitor.findMany({
    where: { siteId: site.id },
    include: { unit: { include: { block: true } } },
    orderBy: { expectedAt: "desc" },
  });
  return (
    <div className="space-y-3">
      <h1 className="font-display text-3xl">Ziyaretçi</h1>
      <Card>
        <form action={inviteVisitorAction} className="space-y-2">
          <Field label="Ad">
            <input name="name" className={inputClass} required />
          </Field>
          <Field label="Amaç">
            <input name="purpose" className={inputClass} defaultValue="Kapı kaydı" />
          </Field>
          <Field label="Plaka">
            <input name="plate" className={inputClass} />
          </Field>
          <Button type="submit" className="w-full">
            Kaydet
          </Button>
        </form>
      </Card>
      {visitors.map((v) => (
        <Card key={v.id}>
          <div className="flex justify-between gap-2">
            <div>
              <p className="font-semibold">{v.name}</p>
              <p className="text-xs text-ink-soft">
                {v.hostName} · {v.unit.block.name}-{v.unit.number} · {formatDate(v.expectedAt, true)}
              </p>
            </div>
            <Pill>{visitorStatus[v.status]}</Pill>
          </div>
          {v.status === "expected" || v.status === "inside" ? (
            <form action={visitorGateAction} className="mt-3">
              <input type="hidden" name="id" value={v.id} />
              <input type="hidden" name="action" value={v.status === "expected" ? "enter" : "leave"} />
              <Button type="submit" className="w-full">
                {v.status === "expected" ? "İçeri al" : "Çıkış yap"}
              </Button>
            </form>
          ) : null}
        </Card>
      ))}
    </div>
  );
}
