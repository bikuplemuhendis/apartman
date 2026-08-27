import { requireRole } from "@/lib/auth";
import { OpsShell } from "@/components/ops-shell";
import type { ReactNode } from "react";

export default async function Layout({ children }: { children: ReactNode }) {
  const user = await requireRole(["field", "manager"]);
  return (
    <OpsShell
      title="Saha"
      userName={user.name}
      links={[
        { href: "/saha", label: "İşlerim" },
        { href: "/saha/tur", label: "Tur" },
        { href: "/saha/demirbas", label: "Demirbaş" },
      ]}
    >
      {children}
    </OpsShell>
  );
}
