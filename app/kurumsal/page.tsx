import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { money } from "@/lib/format";
import { Card, Stat, Button } from "@/components/ui";
import { selectSiteAction } from "@/lib/actions";

export default async function Page() {
  const user = await requireRole(["corporate", "manager"]);
  const sites = await db.site.findMany({
    where: user.organizationId ? { organizationId: user.organizationId } : undefined,
    include: {
      _count: {
        select: {
          units: true,
          workOrders: { where: { status: { notIn: ["done", "cancelled"] } } },
        },
      },
      charges: true,
    },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-4 px-1 pb-8">
      <h1 className="font-display text-3xl text-olive">Portföy</h1>
      <p className="text-sm text-ink-soft">Mavi Bahçe Yönetim — tek ekranda siteler.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {sites.map((site) => {
          const billed = site.charges.reduce((s, c) => s + c.amountKurus + c.lateKurus, 0);
          const collected = site.charges.reduce((s, c) => s + c.paidKurus, 0);
          const rate = billed ? Math.round((collected / billed) * 100) : 0;
          return (
            <Card key={site.id}>
              <p className="text-[11px] uppercase tracking-[0.14em] text-clay">{site.district}</p>
              <h2 className="font-display text-2xl">{site.name}</h2>
              <p className="text-sm text-ink-soft">
                {site._count.units} bağımsız bölüm · {site.kind}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Stat label="Tahsilat" value={`%${rate}`} />
                <Stat label="Açık iş" value={String(site._count.workOrders)} />
              </div>
              <p className="mt-2 text-xs text-ink-soft">Toplanan {money(collected)}</p>
              <form action={selectSiteAction} className="mt-3">
                <input type="hidden" name="siteId" value={site.id} />
                <Button type="submit" variant="ghost" className="px-0 text-clay">
                  Site paneline git
                </Button>
              </form>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
