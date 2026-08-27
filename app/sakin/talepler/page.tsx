import { requireRole } from "@/lib/auth";
import { db } from "@/lib/db";
import { currentSiteId } from "@/lib/auth";
import { workStatus } from "@/lib/labels";
import { Card, Pill } from "@/components/ui";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["resident"]);
  const siteId = await currentSiteId(user);
  if (!siteId) redirect("/giris");
  const orders = await db.workOrder.findMany({
    where: {
      siteId,
      OR: [{ requesterId: user.personId ?? undefined }, { location: { contains: "B-102" } }],
    },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between">
        <h1 className="font-display text-3xl">Talepler</h1>
        <Link href="/sakin/talepler/yeni" className="text-sm font-semibold text-clay">
          Yeni
        </Link>
      </div>
      {orders.map((w) => (
        <Card key={w.id}>
          <div className="flex justify-between gap-2">
            <p className="font-semibold">{w.title}</p>
            <Pill tone={w.status === "done" ? "good" : "info"}>{workStatus[w.status]}</Pill>
          </div>
          <p className="mt-1 text-sm text-ink-soft">
            {w.code} · {w.location} · {w.priority}
          </p>
          <p className="mt-2 text-sm">{w.description}</p>
        </Card>
      ))}
    </div>
  );
}
