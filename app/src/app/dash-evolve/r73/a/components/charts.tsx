"use client";

import { useId, useState } from "react";
import type { BreakdownItem, TrendPoint } from "../lib/data";
import { formatUnit } from "../lib/format";

const round2 = (n: number) => Math.round(n * 100) / 100;

// ---------------------------------------------------------------------------
// Sparkline — small deterministic polyline trend. Coordinates are derived
// from fixed input data only (no Date.now / Math.random), and rounded to 2
// decimal places so server and client markup always match exactly.
// ---------------------------------------------------------------------------
export function Sparkline({
  points,
  colorVar = "#2541B2",
  width = 112,
  height = 32,
}: {
  points: TrendPoint[];
  colorVar?: string;
  width?: number;
  height?: number;
}) {
  if (points.length < 2) return null;
  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const stepX = width / (points.length - 1);
  const coords = values.map((v, i) => {
    const x = round2(i * stepX);
    const y = round2(height - ((v - min) / span) * (height - 4) - 2);
    return `${x},${y}`;
  });
  const last = coords[coords.length - 1].split(",").map(Number);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Trend across ${points.length} periods, ending at ${values[values.length - 1]}`}
      className="overflow-visible"
    >
      <polyline
        points={coords.join(" ")}
        fill="none"
        stroke={colorVar}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={last[0]} cy={last[1]} r={2.5} fill={colorVar} />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// StackedBar — a single 100%-proportional horizontal bar, used for every
// tile's expanded breakdown. One shared component keeps the visual language
// identical across all eight stat tiles.
// ---------------------------------------------------------------------------
export function StackedBar({
  items,
  unit,
  colors,
}: {
  items: BreakdownItem[];
  unit: "currency" | "count" | "percent" | "days";
  colors: string[];
}) {
  const total = items.reduce((sum, item) => sum + item.value, 0) || 1;
  return (
    <div className="flex flex-col gap-2">
      <div
        className="flex h-2.5 w-full overflow-hidden rounded-full bg-zinc-100"
        role="img"
        aria-label={items
          .map((it) => `${it.label}: ${formatUnit(it.value, unit)}`)
          .join(", ")}
      >
        {items.map((item, i) => {
          const pct = round2((item.value / total) * 100);
          return (
            <div
              key={item.label}
              style={{ width: `${pct}%`, backgroundColor: colors[i % colors.length] }}
              className="h-full first:rounded-l-full last:rounded-r-full"
            />
          );
        })}
      </div>
      <ul className="flex flex-col gap-1.5">
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex min-w-0 items-center gap-2 text-zinc-700 font-normal">
              <span
                aria-hidden="true"
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: colors[i % colors.length] }}
              />
              <span className="min-w-0 truncate">{item.label}</span>
            </span>
            <span className="shrink-0 tabular-nums font-medium text-zinc-900">
              {formatUnit(item.value, unit)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---------------------------------------------------------------------------
// RadialProgress — circular progress ring. Circumference is derived from a
// fixed radius via 2*PI*r (a deterministic constant, not Math.random), and
// rounded to 2 decimals before it ever reaches the SVG attribute.
// ---------------------------------------------------------------------------
export function RadialProgress({
  percent,
  size = 56,
  stroke = 6,
  colorVar = "#2541B2",
  label,
}: {
  percent: number;
  size?: number;
  stroke?: number;
  colorVar?: string;
  label: string;
}) {
  const r = (size - stroke) / 2;
  const circumference = round2(2 * Math.PI * r);
  const clamped = Math.max(0, Math.min(100, percent));
  const dash = round2((clamped / 100) * circumference);
  const center = round2(size / 2);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label}>
      <circle
        cx={center}
        cy={center}
        r={r}
        fill="none"
        stroke="#e4e4e7"
        strokeWidth={stroke}
      />
      <circle
        cx={center}
        cy={center}
        r={r}
        fill="none"
        stroke={colorVar}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeDasharray={`${dash} ${circumference}`}
        transform={`rotate(-90 ${center} ${center})`}
      />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// ProgressBar — simple linear progress, used for SLA-style single-value tiles.
// ---------------------------------------------------------------------------
export function ProgressBar({
  percent,
  colorVar = "#2541B2",
  label,
}: {
  percent: number;
  colorVar?: string;
  label: string;
}) {
  const clamped = Math.max(0, Math.min(100, round2(percent)));
  return (
    <div
      className="h-2 w-full overflow-hidden rounded-full bg-zinc-100"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
    >
      <div
        className="h-full rounded-full motion-reduce:transition-none transition-[width] duration-300"
        style={{ width: `${clamped}%`, backgroundColor: colorVar }}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// MiniBarChart — the refund-value hero tile's inline trend chart. Supports
// hover AND keyboard focus crosshair with a single shared aria-live status
// element (never a per-bar floating tooltip), per the table/chart overflow
// and a11y rules.
// ---------------------------------------------------------------------------
export function MiniBarChart({
  points,
  unit,
  colorVar = "#2541B2",
}: {
  points: TrendPoint[];
  unit: "currency" | "count" | "percent" | "days";
  colorVar?: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const groupId = useId();
  const max = Math.max(...points.map((p) => p.value)) || 1;
  const active = activeIndex !== null ? points[activeIndex] : null;

  return (
    <div className="flex flex-col gap-2">
      <div
        className="flex items-end gap-1.5"
        role="group"
        aria-label="Trend by period, use Tab to inspect each bar"
        aria-describedby={`${groupId}-status`}
      >
        {points.map((point, i) => {
          const heightPct = Math.max(6, round2((point.value / max) * 100));
          const isActive = activeIndex === i;
          return (
            <button
              key={point.label}
              type="button"
              tabIndex={0}
              onMouseEnter={() => setActiveIndex(i)}
              onMouseLeave={() => setActiveIndex(null)}
              onFocus={() => setActiveIndex(i)}
              onBlur={() => setActiveIndex(null)}
              aria-label={`${point.label}: ${formatUnit(point.value, unit)}`}
              className="group flex h-16 flex-1 items-end rounded-sm focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2541B2]"
            >
              <span
                className="w-full rounded-sm transition-[opacity] duration-150 motion-reduce:transition-none"
                style={{
                  height: `${heightPct}%`,
                  backgroundColor: colorVar,
                  opacity: isActive || activeIndex === null ? 1 : 0.35,
                }}
              />
            </button>
          );
        })}
      </div>
      <div
        id={`${groupId}-status`}
        aria-live="polite"
        className="h-4 text-xs font-medium tabular-nums text-zinc-600"
      >
        {active ? `${active.label}: ${formatUnit(active.value, unit)}` : "Hover or tab through bars to inspect each period"}
      </div>
    </div>
  );
}
