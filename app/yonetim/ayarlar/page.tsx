import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { logoutAction } from "@/lib/actions";
import { PageHeader, Card, Button } from "@/components/ui";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["manager", "auditor", "corporate"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  return (
    <>
      <PageHeader kicker="Sistem" title="Ayarlar" description="Site kimliği, gecikme oranı, tahsilat kanalı." />
      <Card>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs uppercase tracking-[0.12em] text-ink-soft">Site</dt>
            <dd className="font-semibold">{site.name}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.12em] text-ink-soft">Yönetim</dt>
            <dd className="font-semibold">{site.organization.name}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.12em] text-ink-soft">IBAN</dt>
            <dd className="font-semibold">{site.iban}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.12em] text-ink-soft">Gecikme</dt>
            <dd className="font-semibold">%{site.lateFeeRate} / ay</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.12em] text-ink-soft">Dağıtım</dt>
            <dd className="font-semibold">{site.duesMethod === "equal" ? "Eşit pay" : "Arsa payı"}</dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-[0.12em] text-ink-soft">Paket</dt>
            <dd className="font-semibold">Avlu Siyah + Kurumsal demo</dd>
          </div>
        </dl>
        <form action={logoutAction} className="mt-6">
          <Button variant="ghost" type="submit">
            Çıkış yap
          </Button>
        </form>
      </Card>
    </>
  );
}
