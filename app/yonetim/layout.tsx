import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { roleLabel } from "@/lib/labels";
import { ManagerShell } from "@/components/manager-shell";
import type { ReactNode } from "react";

export default async function Layout({ children }: { children: ReactNode }) {
  const user = await requireRole(["manager", "auditor", "corporate"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  return (
    <ManagerShell userName={user.name} siteName={site.name} roleLabel={roleLabel[user.role] ?? user.role}>
      {children}
    </ManagerShell>
  );
}
