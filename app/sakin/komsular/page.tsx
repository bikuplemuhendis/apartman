import { requireRole } from "@/lib/auth";
import { currentSiteId } from "@/lib/auth";
import { db } from "@/lib/db";
import { Button, Card, Field, inputClass } from "@/components/ui";
import { createListingAction } from "@/lib/actions";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["resident"]);
  const siteId = await currentSiteId(user);
  if (!siteId) redirect("/giris");
  const listings = await db.listing.findMany({
    where: { siteId },
    orderBy: { createdAt: "desc" },
  });
  return (
    <div className="space-y-4">
      <h1 className="font-display text-3xl">Komşular</h1>
      <p className="text-sm text-ink-soft">İkinci el, yolculuk paylaşımı, yardımlaşma.</p>
      <Card>
        <form action={createListingAction} className="space-y-2">
          <Field label="Tür">
            <select name="kind" className={inputClass}>
              <option value="ikinci-el">İkinci el</option>
              <option value="yolculuk">Yolculuk</option>
              <option value="yardım">Yardım</option>
            </select>
          </Field>
          <Field label="Başlık">
            <input name="title" className={inputClass} required />
          </Field>
          <Field label="Açıklama">
            <textarea name="body" className={inputClass} rows={3} required />
          </Field>
          <Button type="submit" className="w-full">
            İlan ver
          </Button>
        </form>
      </Card>
      {listings.map((l) => (
        <Card key={l.id}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-clay">{l.kind}</p>
          <h2 className="font-semibold">{l.title}</h2>
          <p className="mt-1 text-sm text-ink-soft">{l.body}</p>
          <p className="mt-2 text-xs text-ink-soft">
            {l.author} · {l.unitLabel}
          </p>
        </Card>
      ))}
    </div>
  );
}
