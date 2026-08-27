import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { PageHeader, Card, DataList, Pill, Button, inputClass } from "@/components/ui";
import { workPriority, workStatus } from "@/lib/labels";
import { updateWorkOrderAction } from "@/lib/actions";
import { redirect } from "next/navigation";
import Link from "next/link";

function pTone(p: string) {
  if (p === "urgent") return "bad" as const;
  if (p === "high") return "warn" as const;
  return "neutral" as const;
}

export default async function Page() {
  const user = await requireRole(["manager", "auditor", "corporate"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const orders = await db.workOrder.findMany({
    where: { siteId: site.id },
    include: { requester: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <>
      <PageHeader
        kicker="Operasyon"
        title="İş takibi"
        description="Departman, personel ve alana göre iş emri."
        actions={
          <Link href="/sakin/talepler/yeni" className="text-sm font-semibold text-clay">
            Sakin talebi ayrı girişte
          </Link>
        }
      />
      <Card padded={false}>
        <div className="p-4">
          <DataList
            mobileTitle="baslik"
            columns={[
              { key: "kod", label: "Kod" },
              { key: "baslik", label: "İş" },
              { key: "oncelik", label: "Öncelik" },
              { key: "durum", label: "Durum" },
              { key: "aksiyon", label: "" },
            ]}
            rows={orders.map((w) => ({
              id: w.id,
              kod: w.code,
              baslik: (
                <span>
                  <span className="font-semibold">{w.title}</span>
                  <span className="mt-0.5 block text-xs text-ink-soft">
                    {w.location} · {w.category} · {w.assigneeName ?? "atanmadı"}
                  </span>
                </span>
              ),
              oncelik: <Pill tone={pTone(w.priority)}>{workPriority[w.priority]}</Pill>,
              durum: <Pill tone={w.status === "done" ? "good" : "info"}>{workStatus[w.status]}</Pill>,
              aksiyon: (
                <form action={updateWorkOrderAction} className="flex flex-wrap gap-1">
                  <input type="hidden" name="id" value={w.id} />
                  <select name="status" defaultValue={w.status} className={`${inputClass} w-auto py-1 text-xs`}>
                    {Object.entries(workStatus).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                  <input
                    name="assigneeName"
                    defaultValue={w.assigneeName ?? ""}
                    placeholder="Atanan"
                    className={`${inputClass} w-28 py-1 text-xs`}
                  />
                  <Button className="px-3 py-1 text-xs">Kaydet</Button>
                </form>
              ),
            }))}
          />
        </div>
      </Card>
    </>
  );
}
