import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { PageHeader, Card, Field, inputClass, Button } from "@/components/ui";
import { createAnnouncementAction } from "@/lib/actions";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["manager", "auditor", "corporate"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const items = await db.announcement.findMany({
    where: { siteId: site.id },
    orderBy: [{ pinned: "desc" }, { createdAt: "desc" }],
  });
  return (
    <>
      <PageHeader kicker="Yaşam" title="Duyurular" description="Sakin uygulaması ve site web’inde yayınlanır." />
      <Card className="mb-4">
        <form action={createAnnouncementAction} className="grid gap-3 sm:grid-cols-2">
          <Field label="Başlık">
            <input name="title" className={inputClass} required />
          </Field>
          <Field label="Hedef">
            <select name="audience" className={inputClass}>
              <option value="all">Herkes</option>
              <option value="owners">Kat malikleri</option>
            </select>
          </Field>
          <div className="sm:col-span-2">
            <Field label="Metin">
              <textarea name="body" className={inputClass} rows={3} required />
            </Field>
          </div>
          <Button type="submit">Yayınla</Button>
        </form>
      </Card>
      <div className="space-y-3">
        {items.map((a) => (
          <Card key={a.id}>
            <p className="text-xs text-ink-soft">
              {formatDate(a.createdAt)} · {a.audience === "owners" ? "Malikler" : "Herkes"}
              {a.pinned ? " · sabit" : ""}
            </p>
            <h2 className="mt-1 font-display text-xl">{a.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{a.body}</p>
          </Card>
        ))}
      </div>
    </>
  );
}
