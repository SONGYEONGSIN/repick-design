import { CheckCircle2, CircleDashed, CircleSlash, FlaskConical, GitBranch, type LucideIcon, Undo2 } from "lucide-react";
import type { Stage, Verdict } from "../data";
import { STAGE_LABEL } from "../data";

const toneClasses: Record<string, string> = {
  emerald: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200",
  amber: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200",
  zinc: "bg-zinc-100 text-zinc-600 ring-1 ring-inset ring-zinc-200",
  rose: "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200",
  sky: "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200",
};

/**
 * StageChip — lifecycle status pill used only in the watchlist rail, where
 * each row has an entire fixed-width card's worth of room. Icon + text, never
 * color alone, same as before: this one was never the defect.
 */
const STAGE_TONE: Record<Stage, { tone: keyof typeof toneClasses; icon: LucideIcon }> = {
  primary: { tone: "emerald", icon: CheckCircle2 },
  challenger: { tone: "sky", icon: GitBranch },
  ramping: { tone: "amber", icon: FlaskConical },
  shadow: { tone: "zinc", icon: CircleDashed },
  retired: { tone: "zinc", icon: CircleSlash },
};

export function StageChip({ stage }: { stage: Stage }) {
  const cfg = STAGE_TONE[stage];
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-none ${toneClasses[cfg.tone]}`}
    >
      <Icon className="size-3" aria-hidden="true" />
      {STAGE_LABEL[stage]}
    </span>
  );
}

const VERDICT_TONE: Record<Verdict, { tone: keyof typeof toneClasses; icon: LucideIcon; label: string }> = {
  upheld: { tone: "emerald", icon: CheckCircle2, label: "Upheld" },
  reversed: { tone: "zinc", icon: Undo2, label: "Reversed" },
  contested: { tone: "amber", icon: FlaskConical, label: "Contested" },
};

/**
 * VerdictMark — the ruling-table's outcome indicator, redesigned at the
 * source rather than patched from the outside.
 *
 * The r80 "Arbiter" attempt put the status word on-screen inside a pill
 * (icon + gap-1 + px-2 + an 11px label up to "Disputed", 8 characters) and
 * then tried to solve a too-narrow Outcome column by taking width away from
 * the Score column via <colgroup> percentages. That cannot work: the pill's
 * own rendered minimum (icon + gap + horizontal padding + the longest status
 * word, ~74-82px) is wider than any split that still leaves Score its own
 * minimum, so re-gating just traded "pill clipped" for "Score literally
 * overlapping Outcome" — moving the shortage around, not removing it.
 *
 * Here the on-screen content for a table cell is reduced to the icon alone
 * (a fixed ~28px circle). The status word still exists — it is read by
 * screen readers as `sr-only` text next to the icon — so the dual-signal
 * rule ("never convey state by color alone") is intact: a sighted user gets
 * icon shape + hue, a screen-reader user gets the word. What is REMOVED is
 * the on-screen text that was the actual source of the ~80px minimum, so the
 * Verdict column's floor drops from "longest word's width" to "one icon's
 * width" and the Score column never has to be squeezed to make room for it.
 */
export function VerdictMark({ verdict }: { verdict: Verdict }) {
  const cfg = VERDICT_TONE[verdict];
  const Icon = cfg.icon;
  return (
    <span
      className={`inline-flex size-6 shrink-0 items-center justify-center rounded-full ${toneClasses[cfg.tone]}`}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      <span className="sr-only">{cfg.label}</span>
    </span>
  );
}

