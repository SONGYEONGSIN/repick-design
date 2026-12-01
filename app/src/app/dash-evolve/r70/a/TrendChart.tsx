"use client";

import { useState } from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import type { Employee, MonthPoint } from "./data";
import { violationHistory } from "./data";
import { FOCUS_RING_INSET as FOCUS_INSET } from "./focus";
import { Card, SegmentedControl } from "./ui";

const CHART_W = 480;
const CHART_H = 148;
const TOP_PAD = 10;

type Period = "6m" | "12m";

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

export default function TrendChart({ employee }: { employee: Employee }) {
  const [period, setPeriod] = useState<Period>("12m");
  // Ephemeral, chart-local only: no other widget reads this state, and no other widget's state
  // feeds it — a point-hover/focus inspector fully independent of the queue's pin selection.
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const full = violationHistory(employee.seedIndex, employee.historyBaseline);
  const slice: MonthPoint[] = period === "6m" ? full.slice(6) : full;
  const n = slice.length;

  const maxHigh = Math.max(...slice.map((p) => p.high), 1);
  const yMax = maxHigh * 1.2;

  function xAt(i: number) {
    return round2(n === 1 ? CHART_W / 2 : (i / (n - 1)) * CHART_W);
  }
  function yAt(value: number) {
    const usable = CHART_H - TOP_PAD;
    return round2(CHART_H - (value / yMax) * usable);
  }

  const linePath = slice.map((p, i) => `${i === 0 ? "M" : "L"}${xAt(i)},${yAt(p.count)}`).join(" ");
  const bandTop = slice.map((p, i) => `${i === 0 ? "M" : "L"}${xAt(i)},${yAt(p.high)}`).join(" ");
  const bandBottom = slice
    .slice()
    .reverse()
    .map((p, i) => `L${xAt(n - 1 - i)},${yAt(p.low)}`)
    .join(" ");
  const bandPath = `${bandTop} ${bandBottom} Z`;

  const totalViolations = slice.reduce((sum, p) => sum + p.count, 0);
  const half = Math.floor(n / 2);
  const recentAvg = half > 0 ? slice.slice(n - half).reduce((s, p) => s + p.count, 0) / half : 0;
  const priorAvg = half > 0 ? slice.slice(0, half).reduce((s, p) => s + p.count, 0) / half : 0;
  const delta = round2(recentAvg - priorAvg);
  const trendingUp = delta > 0.05;
  const trendingDown = delta < -0.05;

  const hovered = hoveredIndex !== null ? slice[hoveredIndex] : null;

  return (
    <Card as="section" aria-labelledby="trend-heading">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 id="trend-heading" className="text-sm font-semibold text-zinc-50">
          Violation history
        </h3>
        <SegmentedControl
          label="Trend period"
          value={period}
          onChange={setPeriod}
          options={[
            { value: "6m", label: "6M" },
            { value: "12m", label: "12M" },
          ]}
        />
      </div>

      <div className="mt-3 flex items-baseline gap-2">
        <span style={{ fontFamily: "var(--font-display-mono)" }} className="text-3xl font-semibold tabular-nums text-zinc-50">
          {totalViolations}
        </span>
        <span className="text-sm font-normal text-zinc-400">
          violation{totalViolations === 1 ? "" : "s"} flagged, trailing {period === "6m" ? "6" : "12"} months
        </span>
        {(trendingUp || trendingDown) && (
          <span
            className={`ml-auto flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium tabular-nums ${
              trendingUp ? "bg-rose-400/15 text-rose-300" : "bg-emerald-400/15 text-emerald-300"
            }`}
          >
            {trendingUp ? <TrendingUp aria-hidden="true" className="size-3.5" /> : <TrendingDown aria-hidden="true" className="size-3.5" />}
            {trendingUp ? "+" : ""}
            {delta.toFixed(1)}/mo vs prior half
          </span>
        )}
      </div>

      <div className="relative mt-4">
        <svg
          viewBox={`0 0 ${CHART_W} ${CHART_H}`}
          preserveAspectRatio="none"
          className="h-36 w-full overflow-visible text-cyan-400"
          role="img"
          aria-label={`Violation count per month, trailing ${period === "6m" ? "6" : "12"} months, with a confidence band. ${totalViolations} total.`}
        >
          {[0.25, 0.5, 0.75].map((f) => (
            <line
              key={f}
              x1={0}
              x2={CHART_W}
              y1={round2(TOP_PAD + (CHART_H - TOP_PAD) * f)}
              y2={round2(TOP_PAD + (CHART_H - TOP_PAD) * f)}
              stroke="currentColor"
              strokeOpacity={0.08}
              strokeWidth={1}
            />
          ))}
          <path d={bandPath} fill="currentColor" fillOpacity={0.14} stroke="none" />
          <path d={linePath} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          {slice.map((p, i) => (
            <circle
              key={p.month}
              cx={xAt(i)}
              cy={yAt(p.count)}
              r={hoveredIndex === i ? 4.5 : 2.75}
              fill={hoveredIndex === i ? "#fff" : "currentColor"}
              stroke={hoveredIndex === i ? "currentColor" : "none"}
              strokeWidth={hoveredIndex === i ? 2 : 0}
            />
          ))}
          {hovered && (
            <line
              x1={xAt(hoveredIndex as number)}
              x2={xAt(hoveredIndex as number)}
              y1={TOP_PAD}
              y2={CHART_H}
              stroke="currentColor"
              strokeOpacity={0.35}
              strokeWidth={1}
              strokeDasharray="3,3"
            />
          )}
        </svg>

        <div className="absolute inset-0 grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          {slice.map((p, i) => (
            <button
              key={p.month}
              type="button"
              onMouseEnter={() => setHoveredIndex(i)}
              onFocus={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex((v) => (v === i ? null : v))}
              onBlur={() => setHoveredIndex((v) => (v === i ? null : v))}
              aria-label={`${p.month}: ${p.count} violations, confidence band ${p.low} to ${p.high}`}
              className={`h-full min-h-6 w-full min-w-6 rounded ${FOCUS_INSET}`}
            />
          ))}
        </div>
      </div>

      <div className="mt-2 flex justify-between text-[11px] font-normal text-zinc-400">
        <span>{slice[0]?.month}</span>
        <span>{slice[n - 1]?.month}</span>
      </div>

      <p aria-live="polite" className="mt-2 min-h-5 text-xs font-normal text-zinc-400">
        {hovered
          ? `${hovered.month}: ${hovered.count} violations (confidence band ${hovered.low}–${hovered.high})`
          : "Hover or focus a point on the line to read that month's exact count and confidence band."}
      </p>
    </Card>
  );
}
