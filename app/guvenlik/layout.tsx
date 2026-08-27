import { requireRole } from "@/lib/auth";
import { OpsShell } from "@/components/ops-shell";
import type { ReactNode } from "react";

export default async function Layout({ children }: { children: ReactNode }) {
  const user = await requireRole(["security", "manager"]);
  return (
    <OpsShell
      title="Kapı / güvenlik"
      userName={user.name}
      links={[
        { href: "/guvenlik", label: "Bugün" },
        { href: "/guvenlik/ziyaretci", label: "Ziyaretçi" },
        { href: "/guvenlik/kargo", label: "Kargo" },
        { href: "/guvenlik/tur", label: "Tur" },
      ]}
    >
      {children}
    </OpsShell>
  );
}
