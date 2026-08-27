import { requireRole } from "@/lib/auth";
import { loadResidentHome } from "@/lib/context";
import { money, periodLabel, formatDate } from "@/lib/format";
import { chargeStatus } from "@/lib/labels";
import { Button, Card, Pill } from "@/components/ui";
import { payChargeAction } from "@/lib/actions";
import { redirect } from "next/navigation";

export default async function Page() {
  const user = await requireRole(["resident"]);
  const home = await loadResidentHome(user);
  if (!home) redirect("/giris");
  return (
    <div className="space-y-3">
      <h1 className="font-display text-3xl">Aidat</h1>
      <p className="text-sm text-ink-soft">
        ATS kodu {home.unit.atsCode}. Banka ve kart aynı borcu kapatır.
      </p>
      {home.unit.charges.map((c) => {
        const rest = c.amountKurus + c.lateKurus - c.paidKurus;
        return (
          <Card key={c.id}>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs text-ink-soft">{periodLabel(c.period)}</p>
                <p className="font-semibold">{c.title}</p>
                <p className="text-xs text-ink-soft">Son {formatDate(c.dueDate)}</p>
              </div>
              <Pill tone={c.status === "paid" ? "good" : c.status === "overdue" ? "bad" : "warn"}>
                {chargeStatus[c.status]}
              </Pill>
            </div>
            <p className="mt-3 font-display text-2xl">{money(rest)}</p>
            {c.lateKurus > 0 ? (
              <p className="text-xs text-rose">Gecikme tazminatı {money(c.lateKurus)}</p>
            ) : null}
            {rest > 0 ? (
              <form action={payChargeAction} className="mt-3">
                <input type="hidden" name="chargeId" value={c.id} />
                <Button type="submit" className="w-full">
                  Öde
                </Button>
              </form>
            ) : null}
          </Card>
        );
      })}
    </div>
  );
}
