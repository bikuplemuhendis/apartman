import { cn } from "@/lib/format";

export function Logo({
  className,
  inverted = false,
  withWord = true,
}: {
  className?: string;
  inverted?: boolean;
  withWord?: boolean;
}) {
  const ink = inverted ? "#f3eee4" : "#2b3624";
  const clay = "#c05621";
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden>
        <rect x="2" y="2" width="28" height="28" rx="4" fill="none" stroke={ink} strokeWidth="2.2" />
        <rect x="9" y="9" width="14" height="14" rx="1.5" fill="none" stroke={ink} strokeWidth="1.8" />
        <path d="M14 30 V22 H18 V30" fill="none" stroke={clay} strokeWidth="2.2" />
      </svg>
      {withWord ? (
        <span
          className={cn(
            "font-display text-[1.35rem] leading-none tracking-tight",
            inverted ? "text-paper" : "text-olive",
          )}
        >
          Avlu
        </span>
      ) : null}
    </span>
  );
}
