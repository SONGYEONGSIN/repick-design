"use client";

import { useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import type { IncidentSeverity, IncidentStatus, ServiceStatus } from "./data";

/**
 * Font-weight budget for this whole route, measured route-wide: 400 (body copy, captions, table
 * cells, sparkline tick labels), 500 (nav items, field labels, segmented controls, badges) and 600
 * (card titles, the h1, the hero number, the primary action). No `font-bold`/700 anywhere, and
 * every `<th>` carries an explicit `font-medium` override so no UA default bold slips in.
 *
 * A real, opaque, visible focus ring. Tailwind v4 renders `ring-*`/`ring-offset-*` fully
 * transparent unless a ring color is set explicitly, and the combination is fragile even then, so
 * every focusable element on this route uses the plain `outline` utility instead — it sets
 * `outline-style: solid` directly, so there is nothing for an `outline-none` to cancel (and this
 * route never uses `outline-none`). Teal-400 against the zinc-950 surface is a very high-contrast
 * ring, well past the 3:1 non-text floor.
 */
export const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400";
export const FOCUS_INSET = "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-teal-400";

export function Card({ children, className = "", padded = true, id }: { children: ReactNode; className?: string; padded?: boolean; id?: string }) {
  return (
    <div id={id} className={`min-w-0 rounded-2xl border border-white/10 bg-zinc-900 shadow-sm ${padded ? "p-4 sm:p-5" : ""} ${className}`}>
      {children}
    </div>
  );
}

export function CardTitle({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <h2 className={`text-sm font-semibold text-zinc-50 ${className}`}>{children}</h2>;
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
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
            className={`${FOCUS} h-8 whitespace-nowrap rounded-full px-3 text-xs font-medium transition-colors motion-reduce:transition-none ${
              active ? "bg-teal-500/15 text-teal-300" : "text-zinc-400 hover:text-zinc-50"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

/** Underline tabs — visually distinct from the pill-style `SegmentedControl` above so the two
 *  control families never look interchangeable. */
export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
}: {
  tabs: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="flex min-w-0 flex-wrap gap-4 border-b border-white/10">
      {tabs.map((tab) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            className={`${FOCUS} -mb-px whitespace-nowrap border-b-2 px-0.5 py-2 text-sm font-medium transition-colors motion-reduce:transition-none ${
              active ? "border-teal-400 text-teal-300" : "border-transparent text-zinc-400 hover:text-zinc-50"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

/** Plain fill-only progress bar (distinct from `BulletGauge`, which additionally marks a target).
 *  The percentage is always printed as text by the caller alongside it — never conveyed by the bar
 *  alone. */
export function ProgressBar({ value, max, label, tone = "teal" }: { value: number; max: number; label: string; tone?: "teal" | "amber" | "rose" }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  const fillClass = tone === "rose" ? "bg-rose-400" : tone === "amber" ? "bg-amber-400" : "bg-teal-400";
  return (
    <div role="img" aria-label={label} className="h-1.5 w-full min-w-0 overflow-hidden rounded-full bg-white/10">
      <div className={`h-full rounded-full ${fillClass}`} style={{ width: `${pct.toFixed(2)}%` }} />
    </div>
  );
}

const STATUS_TONE: Record<ServiceStatus, { bg: string; text: string; label: string }> = {
  healthy: { bg: "bg-emerald-500/10", text: "text-emerald-300", label: "Healthy" },
  degraded: { bg: "bg-amber-500/10", text: "text-amber-300", label: "Degraded" },
  critical: { bg: "bg-rose-500/10", text: "text-rose-300", label: "Critical" },
};

export function StatusBadge({ status }: { status: ServiceStatus }) {
  const tone = STATUS_TONE[status];
  return <span className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${tone.bg} ${tone.text}`}>{tone.label}</span>;
}

const SEVERITY_TONE: Record<IncidentSeverity, { bg: string; text: string }> = {
  sev1: { bg: "bg-rose-500/10", text: "text-rose-300" },
  sev2: { bg: "bg-amber-500/10", text: "text-amber-300" },
  sev3: { bg: "bg-white/5", text: "text-zinc-300" },
};

export function SeverityBadge({ severity, label }: { severity: IncidentSeverity; label: string }) {
  const tone = SEVERITY_TONE[severity];
  return <span className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${tone.bg} ${tone.text}`}>{label}</span>;
}

const INCIDENT_STATUS_TONE: Record<IncidentStatus, { bg: string; text: string }> = {
  investigating: { bg: "bg-rose-500/10", text: "text-rose-300" },
  monitoring: { bg: "bg-amber-500/10", text: "text-amber-300" },
  resolved: { bg: "bg-emerald-500/10", text: "text-emerald-300" },
};

export function IncidentStatusBadge({ status, label }: { status: IncidentStatus; label: string }) {
  const tone = INCIDENT_STATUS_TONE[status];
  return <span className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${tone.bg} ${tone.text}`}>{label}</span>;
}

export function StatTile({
  label,
  value,
  icon: Icon,
  tone = "text-zinc-50",
  trend,
  sparkline,
}: {
  label: string;
  value: string;
  icon?: LucideIcon;
  tone?: string;
  trend?: ReactNode;
  sparkline?: ReactNode;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-3">
      <div className="flex items-center gap-1.5">
        {Icon && <Icon className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />}
        <p className="min-w-0 truncate text-[11px] font-medium uppercase tracking-[0.08em] text-zinc-400">{label}</p>
      </div>
      <div className="mt-1 flex min-w-0 flex-wrap items-baseline gap-2">
        <p className={`truncate text-xl font-semibold tabular-nums ${tone}`}>{value}</p>
        {trend}
      </div>
      {sparkline && <div className="mt-2">{sparkline}</div>}
    </div>
  );
}

/**
 * Decorative line sparkline. Always `aria-hidden` — every place this is used (the hero card and its
 * four inline stat tiles) already prints its own headline number as plain text right next to it, so
 * the chart never carries information unavailable without hovering.
 */
export function Sparkline({ values, tone = "teal", height = 32 }: { values: number[]; tone?: "teal" | "rose" | "amber" | "zinc"; height?: number }) {
  const width = 120;
  const pad = 2;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const scaleX = (i: number) => pad + (i / Math.max(1, values.length - 1)) * (width - pad * 2);
  const scaleY = (v: number) => height - pad - ((v - min) / range) * (height - pad * 2);

  const linePath = values.map((v, i) => `${i === 0 ? "M" : "L"}${scaleX(i).toFixed(2)},${scaleY(v).toFixed(2)}`).join(" ");
  const areaPath = `${linePath} L${scaleX(values.length - 1).toFixed(2)},${(height - pad).toFixed(2)} L${scaleX(0).toFixed(2)},${(height - pad).toFixed(2)} Z`;

  const strokeClass = tone === "teal" ? "text-teal-400" : tone === "rose" ? "text-rose-400" : tone === "amber" ? "text-amber-400" : "text-zinc-400";
  const fillClass = tone === "teal" ? "fill-teal-400/10" : tone === "rose" ? "fill-rose-400/10" : tone === "amber" ? "fill-amber-400/10" : "fill-zinc-400/10";

  return (
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height={height} aria-hidden="true" className="block overflow-visible">
      <path d={areaPath} className={fillClass} stroke="none" />
      <path d={linePath} fill="none" className={strokeClass} stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * The route's one ephemeral hover/focus inspector (interaction axis B, the "crosshair tooltip").
 * `hoveredIndex` lives inside this single instance and is never lifted to the page, so hovering a
 * sparkline here never reads or sets `pinnedServiceId` (the click-to-pin axis owned by the SLO
 * grid). Keyboard-reachable: focusing the control shows the latest point, and ArrowLeft/ArrowRight
 * walk the series; blur/mouse-leave clears it back to nothing shown.
 */
export function InspectableSparkline({ values, labels, ariaLabel, formatValue }: { values: number[]; labels: string[]; ariaLabel: string; formatValue: (v: number) => string }) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const width = 108;
  const height = 30;
  const pad = 3;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const scaleX = (i: number) => pad + (i / Math.max(1, values.length - 1)) * (width - pad * 2);
  const scaleY = (v: number) => height - pad - ((v - min) / range) * (height - pad * 2);
  const linePath = values.map((v, i) => `${i === 0 ? "M" : "L"}${scaleX(i).toFixed(2)},${scaleY(v).toFixed(2)}`).join(" ");

  const trendUp = values[values.length - 1] >= values[0];

  function nearestIndex(clientX: number, rect: DOMRect): number {
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return Math.round(ratio * (values.length - 1));
  }

  return (
    <div className="relative inline-block">
      <button
        type="button"
        aria-label={`${ariaLabel}. Use arrow keys to inspect each point.`}
        className={`${FOCUS_INSET} -m-1 block rounded-md p-1`}
        onMouseMove={(e) => setHoveredIndex(nearestIndex(e.clientX, e.currentTarget.getBoundingClientRect()))}
        onMouseLeave={() => setHoveredIndex(null)}
        onFocus={() => setHoveredIndex(values.length - 1)}
        onBlur={() => setHoveredIndex(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            setHoveredIndex((i) => Math.max(0, (i ?? values.length - 1) - 1));
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            setHoveredIndex((i) => Math.min(values.length - 1, (i ?? values.length - 1) + 1));
          }
        }}
      >
        <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} aria-hidden="true" className="block">
          <path d={linePath} fill="none" className={trendUp ? "text-teal-400" : "text-rose-400"} stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
          {hoveredIndex !== null && (
            <>
              <line x1={scaleX(hoveredIndex).toFixed(2)} x2={scaleX(hoveredIndex).toFixed(2)} y1={0} y2={height} className="text-white/20" stroke="currentColor" strokeWidth={1} />
              <circle cx={scaleX(hoveredIndex)} cy={scaleY(values[hoveredIndex])} r={2.5} className={trendUp ? "text-teal-300" : "text-rose-300"} fill="currentColor" />
            </>
          )}
        </svg>
      </button>
      {hoveredIndex !== null && (
        <div
          role="status"
          className="pointer-events-none absolute left-1/2 top-full z-10 mt-1 -translate-x-1/2 whitespace-nowrap rounded-md border border-white/10 bg-zinc-800 px-2 py-1 text-[11px] font-normal tabular-nums text-zinc-50 shadow-lg"
        >
          {labels[hoveredIndex]} · {formatValue(values[hoveredIndex])}
        </div>
      )}
    </div>
  );
}

/**
 * Bullet/gauge bar: actual value vs. target, on a shared track. Every value it draws is also
 * printed as plain text by the caller right next to it — the gauge never carries information that
 * isn't already visible without hovering, so (unlike `InspectableSparkline`) it needs no inspector
 * of its own. `role="img"` repeats the full reading as one sentence for screen readers.
 */
export function BulletGauge({ value, target, min, max, label, tone = "teal" }: { value: number; target: number; min: number; max: number; label: string; tone?: "teal" | "amber" | "rose" }) {
  const width = 160;
  const height = 10;
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  const scaleX = (v: number) => ((clamp(v) - min) / (max - min)) * width;
  const fillWidth = scaleX(value);
  const targetX = scaleX(target);
  const fillClass = tone === "rose" ? "fill-rose-400" : tone === "amber" ? "fill-amber-400" : "fill-teal-400";

  return (
    <svg role="img" aria-label={label} viewBox={`0 0 ${width} ${height}`} width="100%" height={height} className="block overflow-visible">
      <rect x={0} y={1.5} width={width.toFixed(2)} height={7} rx={3.5} className="fill-white/10" />
      <rect x={0} y={1.5} width={fillWidth.toFixed(2)} height={7} rx={3.5} className={fillClass} />
      <line x1={targetX.toFixed(2)} x2={targetX.toFixed(2)} y1={-1} y2={height + 1} className="text-zinc-200" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
    </svg>
  );
}
