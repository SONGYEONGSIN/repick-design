import type { LucideIcon } from "lucide-react";
import { CheckCircle2, Circle, CircleDot, AlertTriangle, Clock } from "lucide-react";
import type { Grade } from "../lib/data";
import { GRADE_LABEL } from "../lib/data";

// Safe focus-visible idiom: never `ring-2`+`ring-offset-*` alone (Tailwind v4
// resolves that ring color to alpha 0 on this stack) and never `outline-none`
// anywhere, which can cancel a later `focus-visible:outline-*` rule depending
// on ordering. A plain, explicit `focus-visible:outline-*` is guaranteed to
// paint a visible ring on Tab everywhere this is used.
export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400";

export function InitialsAvatar({
  initials,
  size = 32,
  className = "",
}: {
  initials: string;
  size?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size }}
      className={`flex shrink-0 items-center justify-center rounded-full border border-white/10 bg-zinc-800 text-[11px] font-medium text-zinc-50 ${className}`}
    >
      {initials}
    </span>
  );
}

const GRADE_META: Record<
  Grade,
  { icon: LucideIcon; text: string; bg: string; border: string }
> = {
  A: { icon: CheckCircle2, text: "text-zinc-100", bg: "bg-zinc-800", border: "border-white/10" },
  B: { icon: CircleDot, text: "text-zinc-200", bg: "bg-zinc-800", border: "border-white/10" },
  C: { icon: Circle, text: "text-zinc-300", bg: "bg-zinc-800", border: "border-white/10" },
  D: { icon: AlertTriangle, text: "text-amber-400", bg: "bg-amber-400/10", border: "border-amber-400/20" },
};

/** Color is always paired with an icon + the grade letter text, never color
 * alone — a bare color dot would pass automated a11y checks but still fail
 * sighted/colorblind users relying on color only. */
export function GradeBadge({ grade, className = "" }: { grade: Grade; className?: string }) {
  const meta = GRADE_META[grade];
  const Icon = meta.icon;
  return (
    <span
      title={GRADE_LABEL[grade]}
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[11px] font-medium ${meta.text} ${meta.bg} ${meta.border} ${className}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      Grade {grade}
    </span>
  );
}

export function DaysBadge({ days, overdue, className = "" }: { days: number; overdue: boolean; className?: string }) {
  const Icon = overdue ? AlertTriangle : Clock;
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-medium tabular-nums ${overdue ? "text-amber-400" : "text-zinc-400"} ${className}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      {days}d in stage{overdue ? " \u00b7 overdue" : ""}
    </span>
  );
}
