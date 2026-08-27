import { requireRole } from "@/lib/auth";
import { currentSiteId } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { Card } from "@/components/ui";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["resident"]);
  const siteId = await currentSiteId(user);
  if (!siteId) redirect("/giris");
  const items = await db.announcement.findMany({
    where: { siteId },
    orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
  });
  return (
    <div className="space-y-3">
      <h1 className="font-display text-3xl">Duyurular</h1>
      {items.map((a) => (
        <Card key={a.id}>
          <p className="text-xs text-ink-soft">{formatDate(a.createdAt)}</p>
          <h2 className="font-display text-xl">{a.title}</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-soft">{a.body}</p>
        </Card>
      ))}
    </div>
  );
}
