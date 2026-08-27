import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { loadSite } from "@/lib/context";
import { roleLabel } from "@/lib/labels";
import { ManagerShell } from "@/components/manager-shell";
import { db } from "@/lib/db";
import type { ReactNode } from "react";

export default async function Layout({ children }: { children: ReactNode }) {
  const user = await requireRole(["manager", "auditor", "corporate"]);
  const site = await loadSite(user);
  if (!site) redirect("/giris");
  const sites = user.organizationId
    ? await db.site.findMany({
        where: { organizationId: user.organizationId },
        select: { id: true, name: true },
        orderBy: { name: "asc" },
      })
    : [{ id: site.id, name: site.name }];
  return (
    <ManagerShell
      userName={user.name}
      siteName={site.name}
      siteId={site.id}
      sites={sites}
      roleLabel={roleLabel[user.role] ?? user.role}
    >
      {children}
    </ManagerShell>
  );
}
