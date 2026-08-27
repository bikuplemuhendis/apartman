import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { PageHeader, Card } from "@/components/ui";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["manager", "auditor", "corporate"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const surveys = await db.survey.findMany({
    where: { siteId: site.id },
    include: { options: true },
    orderBy: { closesAt: "desc" },
  });
  return (
    <>
      <PageHeader kicker="Yaşam" title="Anketler" description="Site web’i ve sakin uygulamasında oylanır." />
      <div className="space-y-4">
        {surveys.map((s) => {
          const total = s.options.reduce((n, o) => n + o.votes, 0) || 1;
          return (
            <Card key={s.id}>
              <p className="text-xs text-ink-soft">
                {s.status === "open" ? "Açık" : "Kapandı"} · {formatDate(s.closesAt)}
              </p>
              <h2 className="font-display text-xl">{s.title}</h2>
              <p className="mt-1 text-sm text-ink-soft">{s.body}</p>
              <ul className="mt-4 space-y-2">
                {s.options.map((o) => (
                  <li key={o.id}>
                    <div className="flex justify-between text-sm">
                      <span>{o.label}</span>
                      <span>{o.votes}</span>
                    </div>
                    <div className="mt-1 h-2 overflow-hidden rounded-full bg-paper-2">
                      <div className="h-full bg-olive" style={{ width: `${Math.round((o.votes / total) * 100)}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          );
        })}
      </div>
    </>
  );
}
