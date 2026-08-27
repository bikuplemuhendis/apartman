import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { Button, Card, Pill, inputClass } from "@/components/ui";
import { updateWorkOrderAction } from "@/lib/actions";
import { workStatus } from "@/lib/labels";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["field", "manager"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const orders = await db.workOrder.findMany({
    where: { siteId: site.id, status: { notIn: ["done", "cancelled"] } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="space-y-3">
      <h1 className="font-display text-3xl">İşlerim</h1>
      {orders.map((w) => (
        <Card key={w.id}>
          <div className="flex justify-between gap-2">
            <p className="font-semibold">{w.title}</p>
            <Pill>{workStatus[w.status]}</Pill>
          </div>
          <p className="text-sm text-ink-soft">
            {w.code} · {w.location} · {w.priority}
          </p>
          <p className="mt-2 text-sm">{w.description}</p>
          <form action={updateWorkOrderAction} className="mt-3 flex gap-2">
            <input type="hidden" name="id" value={w.id} />
            <input type="hidden" name="assigneeName" value="Murat Efe" />
            <select name="status" defaultValue={w.status} className={`${inputClass} py-2`}>
              <option value="assigned">Üstlen</option>
              <option value="in_progress">Başla</option>
              <option value="waiting">Parça bekle</option>
              <option value="done">Kapat</option>
            </select>
            <Button type="submit">Kaydet</Button>
          </form>
        </Card>
      ))}
    </div>
  );
}
