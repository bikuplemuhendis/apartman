import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { loadResidentHome } from "@/lib/context";
import { ResidentShell } from "@/components/resident-shell";
import type { ReactNode } from "react";

export default async function Layout({ children }: { children: ReactNode }) {
  const user = await requireRole(["resident"]);
  const home = await loadResidentHome(user);
  if (!home) redirect("/giris");
  const unitLabel = `${home.unit.block.name} Blok · ${home.unit.number}`;
  return (
    <ResidentShell siteName={home.unit.site.name} unitLabel={unitLabel}>
      {children}
    </ResidentShell>
  );
}
