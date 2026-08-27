import { requireRole } from "@/lib/auth";
import { OpsShell } from "@/components/ops-shell";
import type { ReactNode } from "react";

export default async function Layout({ children }: { children: ReactNode }) {
  const user = await requireRole(["corporate", "manager"]);
  return (
    <OpsShell
      title="Kurumsal"
      userName={user.name}
      wide
      links={[
        { href: "/kurumsal", label: "Portföy" },
        { href: "/yonetim", label: "Site paneli" },
      ]}
    >
      {children}
    </OpsShell>
  );
}
