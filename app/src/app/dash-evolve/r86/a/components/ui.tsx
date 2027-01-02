import type { ReactNode } from "react";
import { Ban } from "lucide-react";
import { CATEGORY_TREND, GRADE_META, type Channel, type ConditionGrade } from "../lib/data";

// Safe focus-visible idiom: never pair with `outline-none` (Tailwind v4 can let an
// earlier `outline-none` cancel a later `focus-visible:outline-*` rule depending on
// ordering), and never rely on a bare `ring-*` (it can resolve to a transparent
// color on this stack). An explicit outline color + width + offset is guaranteed to
// paint on every focusable element in this route, including inside popovers and
// SVG hit targets.
export const FOCUS_RING = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-xl border border-zinc-200 bg-white shadow-sm ${className}`}>{children}</div>;
}

/** Shape, not color, is the primary way condition grades are told apart — this
 * mapping is shared between badges/legend chips (rendered as a small standalone
 * svg here) and the scatter chart's point markers (rendered inline in that svg). */
export function GradeShape({ grade, size = 14, className = "" }: { grade: ConditionGrade; size?: number; className?: string }) {
  const common = { className: `shrink-0 ${className}` };
  switch (grade) {
    case "A":
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" {...common}>
          <circle cx="8" cy="8" r="6" className="fill-indigo-600" />
        </svg>
      );
    case "B":
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" {...common}>
          <rect x="3" y="3" width="10" height="10" rx="1.5" className="fill-indigo-600" />
        </svg>
      );
    case "C":
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" {...common}>
          <rect x="3.3" y="3.3" width="9.4" height="9.4" rx="1.2" transform="rotate(45 8 8)" className="fill-zinc-500" />
        </svg>
      );
    case "D":
      return (
        <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" {...common}>
          <polygon points="8,2.5 14,13 2,13" className="fill-zinc-500" />
        </svg>
      );
  }
}

export function GradeBadge({ grade, className = "" }: { grade: ConditionGrade; className?: string }) {
  const meta = GRADE_META[grade];
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md border px-1.5 py-0.5 text-[11px] font-medium ${meta.swatchBg} ${meta.swatchText} ${meta.swatchBorder} ${className}`}
    >
      <GradeShape grade={grade} size={9} />
      {meta.label}
    </span>
  );
}

export function ChannelBadge({ channel, className = "" }: { channel: Channel; className?: string }) {
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-md border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[11px] font-medium text-zinc-600 ${className}`}>
      {channel}
    </span>
  );
}

export function ExcludedBadge({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md border border-zinc-300 bg-zinc-100 px-1.5 py-0.5 text-[11px] font-medium text-zinc-600 ${className}`}>
      <Ban className="h-3 w-3 shrink-0" aria-hidden="true" />
      Excluded from floor
    </span>
  );
}

export function InitialsAvatar({ initials, size = 32, className = "" }: { initials: string; size?: number; className?: string }) {
  return (
    <span
      style={{ width: size, height: size }}
      className={`inline-flex shrink-0 items-center justify-center rounded-full border border-indigo-200 bg-indigo-50 text-[11px] font-semibold text-indigo-700 ${className}`}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}

/** Horizontal meter. Label is rendered beside the track rather than inside it, so
 * it stays on a near-white surface (zinc-500 floor) instead of the tinted track
 * (zinc-100, which would require the darker zinc-600 floor). */
export function Meter({ pct, label }: { pct: number; label: string }) {
  const clamped = Math.max(0, Math.min(100, Math.round(pct)));
  return (
    <div className="flex items-center gap-2">
      <div role="progressbar" aria-valuenow={clamped} aria-valuemin={0} aria-valuemax={100} aria-label={label} className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-100">
        <div className="h-full rounded-full bg-indigo-600" style={{ width: `${clamped}%` }} />
      </div>
      <span className="shrink-0 text-xs font-medium tabular-nums text-zinc-700">{clamped}%</span>
    </div>
  );
}

/** Category-level price-trend sparkline. One fixed, literal data series (not tied
 * to whichever comp is pinned) — deterministic, trig-free, coordinates rounded to
 * 2 decimals. Area fill stays within the 15–20% opacity band for fills. */
export function Sparkline({ className = "" }: { className?: string }) {
  const values = CATEGORY_TREND;
  const w = 160;
  const h = 40;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1, max - min);
  const step = w / (values.length - 1);
  const points = values.map((v, i) => {
    const x = Math.round(i * step * 100) / 100;
    const y = Math.round((h - 4 - ((v - min) / span) * (h - 8)) * 100) / 100;
    return { x, y };
  });
  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const areaPath = `${linePath} L${w},${h} L0,${h} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={`h-10 w-full ${className}`} role="img" aria-label={`8-week category average price trend, from ${values[0]} down to ${values[values.length - 1]} dollars`}>
      <path d={areaPath} className="fill-indigo-600" fillOpacity={0.15} />
      <path d={linePath} className="fill-none stroke-indigo-600" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={points[points.length - 1].x} cy={points[points.length - 1].y} r={2.2} className="fill-indigo-600" />
    </svg>
  );
}
