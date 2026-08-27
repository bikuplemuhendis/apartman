import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { channelLabel } from "@/lib/labels";
import { PageHeader, Card, Field, inputClass, Button, Pill, DataList } from "@/components/ui";
import { createCampaignAction } from "@/lib/actions";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["manager", "corporate"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const campaigns = await db.campaign.findMany({
    where: { siteId: site.id },
    orderBy: { sentAt: "desc" },
  });
  return (
    <>
      <PageHeader kicker="Yaşam" title="E-posta / SMS / WhatsApp" description="Şablon, hedef kitle ve gönderim geçmişi." />
      <Card className="mb-4">
        <form action={createCampaignAction} className="grid gap-3">
          <Field label="Kanal">
            <select name="channel" className={inputClass}>
              <option value="sms">SMS</option>
              <option value="email">E-posta</option>
              <option value="whatsapp">WhatsApp</option>
            </select>
          </Field>
          <Field label="Başlık">
            <input name="title" className={inputClass} required />
          </Field>
          <Field label="Metin">
            <textarea name="body" className={inputClass} rows={3} required />
          </Field>
          <Button type="submit">Gönder (demo)</Button>
        </form>
      </Card>
      <Card>
        <DataList
          mobileTitle="baslik"
          columns={[
            { key: "baslik", label: "Kampanya" },
            { key: "kanal", label: "Kanal" },
            { key: "alici", label: "Alıcı" },
            { key: "durum", label: "Durum" },
            { key: "tarih", label: "Tarih" },
          ]}
          rows={campaigns.map((c) => ({
            id: c.id,
            baslik: c.title,
            kanal: channelLabel[c.channel] ?? c.channel,
            alici: String(c.recipients),
            durum: <Pill tone={c.status === "sent" ? "good" : "warn"}>{c.status === "sent" ? "Gönderildi" : "Taslak"}</Pill>,
            tarih: c.sentAt ? formatDate(c.sentAt, true) : "—",
          }))}
        />
      </Card>
    </>
  );
}
