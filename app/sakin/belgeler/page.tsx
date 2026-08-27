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
  const docs = await db.document.findMany({
    where: { siteId },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="space-y-3">
      <h1 className="font-display text-3xl">Belgeler</h1>
      {docs.map((d) => (
        <Card key={d.id}>
          <p className="text-xs text-ink-soft">{d.category}</p>
          <p className="font-semibold">{d.title}</p>
          <p className="text-xs text-ink-soft">
            {d.sizeLabel} · {formatDate(d.createdAt)}
          </p>
        </Card>
      ))}
    </div>
  );
}
