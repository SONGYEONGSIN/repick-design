"use client";

import type { ReactNode } from "react";
import { STATUS_META, type Status } from "../lib/data";

/**
 * Font-weight budget for this whole route, held to exactly three rendered weights: 400 (body copy,
 * captions, card metadata), 500 (nav items, labels, badges, segmented controls) and 600 (the h1,
 * section headings, card/column titles, primary actions). No `font-bold`/700 anywhere.
 *
 * Focus ring: the plain `outline` utility, not `ring-*`/`ring-offset-*` (Tailwind v4 renders those
 * fully transparent without an explicit color token wired through the theme) and never paired with
 * `outline-none` afterwards — there is nothing here for an `outline-none` to cancel. Teal-400 against
 * the zinc-950/zinc-900 surfaces in this route measures 9.5:1+ contrast, comfortably past the 3:1
 * non-text minimum, so it stays visible on every one of the calendar's small day-cell buttons too.
 */
export const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400";

/** The one card shell on this route: same radius, border and surface everywhere it's used (the
 *  calendar/board hero, the detail panel, the rollup strip), with a consistent default padding
 *  that a caller can still override via `className` when a specific section needs none. */
export function Card({ children, className = "", padded = true }: { children: ReactNode; className?: string; padded?: boolean }) {
  return <div className={`min-w-0 rounded-2xl border border-white/10 bg-zinc-900 ${padded ? "p-3 sm:p-4" : ""} ${className}`}>{children}</div>;
}

export function StatusBadge({ status }: { status: Status }) {
  const meta = STATUS_META[status];
  return (
    <span className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}>
      {meta.label}
    </span>
  );
}

/**
 * Not `aria-hidden` — in `BoardView` and `DetailPanel`'s day list this is the only on-screen trace
 * of who a deliverable is assigned to, so its `aria-label` (which the accessible-name computation
 * for an enclosing `<button>` pulls in from a labelled descendant) is the one place that information
 * reaches screen readers. The two-letter initials stay visible-but-decorative inside it.
 */
export function InitialsBadge({ initials, title }: { initials: string; title: string }) {
  return (
    <span
      role="img"
      aria-label={`Assigned to ${title}`}
      title={title}
      className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[10px] font-medium text-zinc-300"
    >
      <span aria-hidden="true">{initials}</span>
    </span>
  );
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string; icon?: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex min-w-0 flex-wrap items-center gap-0.5 rounded-full border border-white/10 bg-white/5 p-1">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`${FOCUS} flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-medium transition-colors motion-reduce:transition-none ${
              active ? "bg-teal-500/15 text-teal-300" : "text-zinc-400 hover:text-zinc-50"
            }`}
          >
            {opt.icon}
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Decorative weekly-load sparkline. Always `aria-hidden` — every caller prints the week's total as
 * plain text (via `fmtHours`) right next to it, so the chart never carries information unavailable
 * without looking at the line itself.
 */
export function Sparkline({ values, height = 32 }: { values: number[]; height?: number }) {
  const width = 140;
  const pad = 3;
  const max = Math.max(1, ...values);
  const scaleX = (i: number) => pad + (i / Math.max(1, values.length - 1)) * (width - pad * 2);
  const scaleY = (v: number) => height - pad - (v / max) * (height - pad * 2);
  const linePath = values.map((v, i) => `${i === 0 ? "M" : "L"}${scaleX(i).toFixed(2)},${scaleY(v).toFixed(2)}`).join(" ");
  const areaPath = `${linePath} L${scaleX(values.length - 1).toFixed(2)},${(height - pad).toFixed(2)} L${scaleX(0).toFixed(2)},${(height - pad).toFixed(2)} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} aria-hidden="true" className="block overflow-visible">
      <path d={areaPath} className="fill-teal-400/10" stroke="none" />
      <path d={linePath} fill="none" className="text-teal-400" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
