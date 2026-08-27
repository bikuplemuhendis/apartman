import { cn } from "@/lib/format";
import type { ButtonHTMLAttributes, ReactNode } from "react";

export function Card({
  children,
  className,
  padded = true,
}: {
  children: ReactNode;
  className?: string;
  padded?: boolean;
}) {
  return (
    <section
      className={cn(
        "rounded-2xl border border-line bg-white/70 shadow-[0_1px_0_rgba(27,23,18,0.04)]",
        padded && "p-4 sm:p-5",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function PageHeader({
  kicker,
  title,
  description,
  actions,
}: {
  kicker?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {kicker ? (
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-clay">{kicker}</p>
        ) : null}
        <h1 className="font-display text-3xl tracking-tight text-ink sm:text-[2rem]">{title}</h1>
        {description ? <p className="mt-1 max-w-2xl text-sm text-ink-soft">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function Stat({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "good" | "warn" | "bad";
}) {
  const valueColor =
    tone === "good"
      ? "text-moss"
      : tone === "warn"
        ? "text-clay"
        : tone === "bad"
          ? "text-rose"
          : "text-ink";
  return (
    <Card>
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-soft">{label}</p>
      <p className={cn("mt-2 font-display text-2xl tracking-tight sm:text-[1.85rem]", valueColor)}>{value}</p>
      {hint ? <p className="mt-1 text-xs text-ink-soft">{hint}</p> : null}
    </Card>
  );
}

export function Pill({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "good" | "warn" | "bad" | "info";
}) {
  const tones = {
    neutral: "bg-paper-2 text-ink",
    good: "bg-moss/12 text-moss",
    warn: "bg-clay/12 text-clay-2",
    bad: "bg-rose/12 text-rose",
    info: "bg-olive/10 text-olive-2",
  };
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold", tones[tone])}>
      {children}
    </span>
  );
}

export function Button({
  children,
  className,
  variant = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
}) {
  const variants = {
    primary: "bg-clay text-white hover:bg-clay-2",
    secondary: "bg-olive text-paper hover:bg-olive-2",
    ghost: "bg-transparent text-ink border border-line hover:bg-paper-2",
    danger: "bg-rose text-white hover:bg-rose/90",
  };
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50",
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.12em] text-ink-soft">{label}</span>
      {children}
    </label>
  );
}

export const inputClass =
  "w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none ring-clay/30 focus:ring-2";

export function Empty({ title, body }: { title: string; body?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-line px-4 py-10 text-center">
      <p className="font-display text-xl">{title}</p>
      {body ? <p className="mt-1 text-sm text-ink-soft">{body}</p> : null}
    </div>
  );
}

export function DataList({
  columns,
  rows,
  mobileTitle,
}: {
  columns: { key: string; label: string; hideOnMobile?: boolean; align?: "right" }[];
  rows: Array<Record<string, ReactNode> & { id: string; href?: string }>;
  mobileTitle: string;
}) {
  return (
    <div>
      <div className="space-y-2 md:hidden">
        {rows.map((row) => (
          <article key={row.id} className="rounded-2xl border border-line bg-white/70 p-3">
            <div className="text-sm font-semibold">{row[mobileTitle]}</div>
            <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-ink-soft">
              {columns
                .filter((c) => c.key !== mobileTitle)
                .map((c) => (
                  <div key={c.key} className="min-w-0">
                    <dt className="uppercase tracking-[0.12em]">{c.label}</dt>
                    <dd className="truncate text-ink">{row[c.key]}</dd>
                  </div>
                ))}
            </dl>
          </article>
        ))}
      </div>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead>
            <tr className="border-b border-line text-[11px] uppercase tracking-[0.14em] text-ink-soft">
              {columns.map((c) => (
                <th key={c.key} className={cn("py-2.5 font-semibold", c.align === "right" && "text-right")}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-line/70 last:border-0">
                {columns.map((c) => (
                  <td key={c.key} className={cn("py-3 align-middle", c.align === "right" && "text-right")}>
                    {row[c.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
