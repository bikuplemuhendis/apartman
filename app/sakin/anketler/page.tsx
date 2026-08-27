import { requireRole } from "@/lib/auth";
import { currentSiteId } from "@/lib/auth";
import { db } from "@/lib/db";
import { Button, Card } from "@/components/ui";
import { voteSurveyAction } from "@/lib/actions";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["resident"]);
  const siteId = await currentSiteId(user);
  if (!siteId) redirect("/giris");
  const surveys = await db.survey.findMany({
    where: { siteId },
    include: { options: true },
    orderBy: { closesAt: "desc" },
  });
  return (
    <div className="space-y-4">
      <h1 className="font-display text-3xl">Anketler</h1>
      {surveys.map((s) => (
        <Card key={s.id}>
          <h2 className="font-display text-xl">{s.title}</h2>
          <p className="mt-1 text-sm text-ink-soft">{s.body}</p>
          <ul className="mt-3 space-y-2">
            {s.options.map((o) => (
              <li key={o.id}>
                <form action={voteSurveyAction}>
                  <input type="hidden" name="optionId" value={o.id} />
                  <Button
                    type="submit"
                    variant="ghost"
                    className="w-full justify-between"
                    disabled={s.status !== "open"}
                  >
                    <span>{o.label}</span>
                    <span>{o.votes}</span>
                  </Button>
                </form>
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </div>
  );
}
