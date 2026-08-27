import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { PageHeader, Card, Pill } from "@/components/ui";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["manager", "auditor", "corporate"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const meetings = await db.meeting.findMany({
    where: { siteId: site.id },
    orderBy: { startsAt: "desc" },
  });
  return (
    <>
      <PageHeader kicker="Yaşam" title="Genel kurul" description="Çağrı, gündem, nisap. Tutanak belgelerde." />
      <div className="space-y-4">
        {meetings.map((m) => (
          <Card key={m.id}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-2xl">{m.title}</h2>
                <p className="text-sm text-ink-soft">
                  {formatDate(m.startsAt, true)} · {m.location} · nisap {m.quorum}
                </p>
              </div>
              <Pill tone="info">{m.status === "scheduled" ? "Planlandı" : m.status}</Pill>
            </div>
            <pre className="mt-4 whitespace-pre-wrap font-sans text-sm leading-relaxed text-ink-soft">{m.agenda}</pre>
          </Card>
        ))}
      </div>
    </>
  );
}
