import type { ReactNode } from "react";
import { AlertTriangle, CheckCircle2, Circle, Clock, Info, ShieldAlert, ShieldCheck, Siren, XCircle } from "lucide-react";
import type { AppStatus, ReviewStage, RiskTier, StepState } from "../lib/data";
import { STAGE_LABEL, STATUS_LABEL, TIER_LABEL } from "../lib/data";

// Safe focus-visible idiom, used everywhere in this route: never pair with
// `outline-none`, and never rely on a bare `ring-*` utility alone (it can
// resolve to a transparent color on this Tailwind v4 stack). An explicit
// outline color + width + offset is guaranteed to paint, including inside
// popovers, the command palette, and SVG hit targets.
export const FOCUS_RING = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-zinc-200 bg-white shadow-sm ${className}`}>{children}</div>;
}

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-500 ${className}`}>{children}</p>;
}

/** One accent color only (violet), restrained to interactive/emphasis use.
 * Status, tier and step meaning is carried by icon + label text, never by
 * hue alone — a status badge and a tier badge that happened to share a color
 * would still be told apart by their icon and their text. */
export const STATUS_META: Record<AppStatus, { icon: typeof Clock; bg: string; text: string; border: string }> = {
  pending: { icon: Clock, bg: "bg-zinc-50", text: "text-zinc-600", border: "border-zinc-200" },
  needs_info: { icon: Info, bg: "bg-zinc-100", text: "text-zinc-700", border: "border-zinc-300" },
  flagged: { icon: AlertTriangle, bg: "bg-violet-600", text: "text-white", border: "border-violet-600" },
  approved: { icon: CheckCircle2, bg: "bg-violet-50", text: "text-violet-700", border: "border-violet-200" },
  rejected: { icon: XCircle, bg: "bg-zinc-100", text: "text-zinc-600", border: "border-zinc-200" },
};

export function StatusBadge({ status, className = "" }: { status: AppStatus; className?: string }) {
  const meta = STATUS_META[status];
  const Icon = meta.icon;
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[11px] font-medium ${meta.bg} ${meta.text} ${meta.border} ${className}`}>
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      {STATUS_LABEL[status]}
    </span>
  );
}

export const TIER_META: Record<RiskTier, { icon: typeof ShieldCheck; text: string }> = {
  low: { icon: ShieldCheck, text: "text-zinc-500" },
  medium: { icon: ShieldAlert, text: "text-zinc-600" },
  high: { icon: AlertTriangle, text: "text-zinc-700" },
  critical: { icon: Siren, text: "text-violet-700" },
};

export function TierTag({ tier, score, className = "" }: { tier: RiskTier; score: number; className?: string }) {
  const meta = TIER_META[tier];
  const Icon = meta.icon;
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium ${meta.text} ${className}`}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {TIER_LABEL[tier]}
      <span className="tabular-nums text-zinc-600">· {score}</span>
    </span>
  );
}

export function StageBadge({ stage, className = "" }: { stage: ReviewStage; className?: string }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-md border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[11px] font-medium text-zinc-600 ${className}`}>
      {STAGE_LABEL[stage]}
    </span>
  );
}

const STEP_META: Record<StepState, { icon: typeof CheckCircle2; text: string; label: string }> = {
  verified: { icon: CheckCircle2, text: "text-violet-700", label: "Verified" },
  pending: { icon: Circle, text: "text-zinc-500", label: "Pending" },
  failed: { icon: XCircle, text: "text-zinc-700", label: "Failed" },
};

export function StepRow({ label, state }: { label: string; state: StepState }) {
  const meta = STEP_META[state];
  const Icon = meta.icon;
  return (
    <div className="flex items-center justify-between gap-2 py-1.5">
      <span className="text-sm font-normal text-zinc-700">{label}</span>
      <span className={`inline-flex items-center gap-1 text-xs font-medium ${meta.text}`}>
        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {meta.label}
      </span>
    </div>
  );
}

export function InitialsAvatar({ initials, size = 32, className = "" }: { initials: string; size?: number; className?: string }) {
  return (
    <span
      style={{ width: size, height: size }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-violet-200 bg-violet-50 text-[11px] font-semibold text-violet-700 ${className}`}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

/** Generic segmented control. Used both for the chart's own "group by" view
 * toggle and the rail's own status filter — two independent instances, each
 * owning its own state in its parent, never shared. */
export function SegmentedControl<T extends string>({
  ariaLabel,
  value,
  onChange,
  options,
  className = "",
}: {
  ariaLabel: string;
  value: T;
  onChange: (v: T) => void;
  options: { id: T; label: string }[];
  className?: string;
}) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className={`inline-flex items-center gap-0.5 rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 ${className}`}>
      {options.map((opt) => {
        const selected = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(opt.id)}
            className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors motion-reduce:transition-none ${FOCUS_RING} ${
              selected ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
