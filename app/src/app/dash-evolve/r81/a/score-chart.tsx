"use client";

import { useId, useState } from "react";
import {
  BIN_COUNT,
  binLabel,
  binMidpoint,
  computeVariantStats,
  deltaVsBaselinePts,
  type ScoringVariant,
} from "./data";

export type ChartView = "volume" | "calibration";

const VB_W = 680;
const VB_H = 206;
const MARGIN_X = 14;
const TOP = 26;
const PLOT_H = 124;
const BASE_Y = TOP + PLOT_H; // 150
const AXIS_LABEL_Y = BASE_Y + 22;
const FOOT_LABEL_Y = VB_H - 4;
const GAP = 9;
const PLOT_W = VB_W - MARGIN_X * 2;
const COL_W = (PLOT_W - GAP * (BIN_COUNT - 1)) / BIN_COUNT;

function colX(i: number) {
  return Math.round((MARGIN_X + i * (COL_W + GAP)) * 100) / 100;
}
function colCenterX(i: number) {
  return Math.round((colX(i) + COL_W / 2) * 100) / 100;
}

/**
 * The console's single dominant visualization. Two view modes read the SAME
 * per-bin data two genuinely different ways: "volume" plots raw counts
 * (stacked verdict counts per predicted-score bin); "calibration" plots
 * accuracy (actual upheld-rate per bin against the y=x ideal diagonal) — a
 * different y-axis unit entirely, not a rescale of the same columns.
 *
 * `tracedBin` is driven from OUTSIDE this component (a ruling row
 * hovered/focused in the right-pane table, see verdict-panel.tsx) and is a
 * completely separate piece of state from this component's own `hoveredBin`
 * (set only by hovering/focusing a column directly, for the crosshair
 * tooltip). The two can be active on different bins at once, with no shared
 * id threaded between them.
 */
export function ScoreChart({
  variant,
  view,
  tracedBin,
}: {
  variant: ScoringVariant;
  view: ChartView;
  tracedBin: number | null;
}) {
  const [hoveredBin, setHoveredBin] = useState<number | null>(null);
  const titleId = useId();
  const stats = computeVariantStats(variant);
  const delta = deltaVsBaselinePts(variant);

  const maxCount = Math.max(1, ...variant.bins.map((b) => b.count));
  const tooltipBin = hoveredBin;

  return (
    <div className="flex h-full min-w-0 flex-col">
      {/* @container: this stat strip responds to the CHART PANE's own rendered width (which
          varies a lot — it is the flexible middle of a 3-pane shell squeezed between two
          fixed-width rails), not the viewport, so a 4-up layout only kicks in once this pane
          itself has the room, never because the window happens to be wide while the pane stays
          narrow. */}
      <div className="@container grid grid-cols-12 gap-3 border-b border-zinc-200 p-4">
        <div className="col-span-6 min-w-0 @min-[540px]:col-span-3">
          <Stat label="Mean score" value={stats.meanScore.toFixed(2)} />
        </div>
        <div className="col-span-6 min-w-0 @min-[540px]:col-span-3">
          <Stat label="Calibration error" value={`${stats.calibrationErrorPct.toFixed(1)}%`} />
        </div>
        <div className="col-span-6 min-w-0 @min-[540px]:col-span-3">
          <Stat label="Upheld rate" value={`${stats.upheldRatePct.toFixed(1)}%`} />
        </div>
        <div className="col-span-6 min-w-0 @min-[540px]:col-span-3">
          <Stat
            label="vs. baseline"
            value={delta === 0 ? "baseline" : `${delta > 0 ? "+" : ""}${delta.toFixed(1)} pts`}
            tone={delta > 0 ? "emerald" : delta < 0 ? "rose" : "zinc"}
          />
        </div>
      </div>

      <div className="relative min-h-0 flex-1 p-4">
        <svg
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          role="img"
          aria-labelledby={titleId}
          className="h-full w-full"
          preserveAspectRatio="xMidYMid meet"
        >
          <title id={titleId}>
            {view === "volume"
              ? `Ruling counts by predicted score bin for ${variant.label}`
              : `Actual upheld rate by predicted score bin for ${variant.label}, against the ideal diagonal`}
          </title>

          <line x1={MARGIN_X} y1={BASE_Y} x2={VB_W - MARGIN_X} y2={BASE_Y} stroke="#e4e4e7" strokeWidth={1} />

          {view === "volume" ? (
            <VolumeColumns variant={variant} maxCount={maxCount} hoveredBin={hoveredBin} tracedBin={tracedBin} onHover={setHoveredBin} />
          ) : (
            <CalibrationCurve variant={variant} hoveredBin={hoveredBin} tracedBin={tracedBin} onHover={setHoveredBin} />
          )}

          {variant.bins.map((b) => (
            <text
              key={b.index}
              x={colCenterX(b.index)}
              y={AXIS_LABEL_Y}
              textAnchor="middle"
              className="fill-zinc-500 font-sans text-[10px] tabular-nums"
            >
              {(b.index / BIN_COUNT).toFixed(1)}
            </text>
          ))}
          <text x={VB_W / 2} y={FOOT_LABEL_Y} textAnchor="middle" className="fill-zinc-500 font-sans text-[9.5px] uppercase tracking-wider">
            Predicted match score
          </text>
        </svg>

        {tooltipBin !== null ? <BinTooltip variant={variant} view={view} index={tooltipBin} /> : null}
      </div>
    </div>
  );
}

function Stat({ label, value, tone = "default" }: { label: string; value: string; tone?: "default" | "emerald" | "rose" | "zinc" }) {
  // text-emerald-600 measures 3.65:1 on this strip's white background, below
  // the 4.5:1 AA floor for normal-size text — darkened to -700 (5.36:1).
  const toneClass =
    tone === "emerald" ? "text-emerald-700" : tone === "rose" ? "text-rose-600" : tone === "zinc" ? "text-zinc-500" : "text-zinc-900";
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">{label}</p>
      <p className={`mt-0.5 truncate text-[18px] font-semibold tabular-nums ${toneClass}`}>{value}</p>
    </div>
  );
}

function VolumeColumns({
  variant,
  maxCount,
  hoveredBin,
  tracedBin,
  onHover,
}: {
  variant: ScoringVariant;
  maxCount: number;
  hoveredBin: number | null;
  tracedBin: number | null;
  onHover: (i: number | null) => void;
}) {
  return (
    <>
      {variant.bins.map((b) => {
        const x = colX(b.index);
        const reversed = b.count - b.upheld - b.contested;
        const totalH = Math.round((b.count / maxCount) * PLOT_H * 100) / 100;
        const upheldH = b.count > 0 ? Math.round((b.upheld / b.count) * totalH * 100) / 100 : 0;
        const contestedH = b.count > 0 ? Math.round((b.contested / b.count) * totalH * 100) / 100 : 0;
        const reversedH = Math.round((totalH - upheldH - contestedH) * 100) / 100;

        const yUpheld = BASE_Y - upheldH;
        const yReversed = yUpheld - reversedH;
        const yContested = yReversed - contestedH;
        const topY = BASE_Y - totalH;
        const isHovered = hoveredBin === b.index;
        const isTraced = tracedBin === b.index;

        return (
          <g key={b.index}>
            {isHovered ? <rect x={x - 3} y={TOP} width={COL_W + 6} height={PLOT_H} className="fill-zinc-100" /> : null}
            {b.count > 0 ? (
              <>
                <rect x={x} y={yUpheld} width={COL_W} height={Math.max(0, upheldH)} fill="#10b981" />
                <rect x={x} y={yReversed} width={COL_W} height={Math.max(0, reversedH)} fill="#a1a1aa" />
                <rect x={x} y={yContested} width={COL_W} height={Math.max(0, contestedH)} fill="#f59e0b" />
              </>
            ) : null}
            {isTraced ? (
              <rect x={x - 2} y={topY - 2} width={COL_W + 4} height={totalH + 2} rx={2} fill="none" stroke="#e11d48" strokeWidth={2} />
            ) : null}
            <text x={colCenterX(b.index)} y={topY - 6} textAnchor="middle" className="fill-zinc-500 font-sans text-[10.5px] font-medium tabular-nums">
              {b.count}
            </text>
            <rect
              tabIndex={0}
              role="button"
              aria-label={`Bin ${binLabel(b.index)}: ${b.count} rulings, ${b.upheld} upheld, ${reversed} reversed, ${b.contested} contested`}
              x={x}
              y={TOP}
              width={COL_W}
              height={PLOT_H}
              fill="transparent"
              className="cursor-pointer"
              style={{ outline: "none" }}
              onFocus={(e) => {
                e.currentTarget.style.outline = "2px solid #e11d48";
                e.currentTarget.style.outlineOffset = "2px";
                onHover(b.index);
              }}
              onBlur={(e) => {
                e.currentTarget.style.outline = "none";
                onHover(null);
              }}
              onMouseEnter={() => onHover(b.index)}
              onMouseLeave={() => onHover(null)}
            />
          </g>
        );
      })}
    </>
  );
}

function CalibrationCurve({
  variant,
  hoveredBin,
  tracedBin,
  onHover,
}: {
  variant: ScoringVariant;
  hoveredBin: number | null;
  tracedBin: number | null;
  onHover: (i: number | null) => void;
}) {
  const points = variant.bins.map((b) => {
    const mid = binMidpoint(b.index);
    const actualRate = b.count > 0 ? b.upheld / b.count : 0;
    const x = colCenterX(b.index);
    const yIdeal = Math.round((BASE_Y - mid * PLOT_H) * 100) / 100;
    const yActual = Math.round((BASE_Y - actualRate * PLOT_H) * 100) / 100;
    return { index: b.index, x, yIdeal, yActual, actualRate, count: b.count };
  });

  const idealPath = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.yIdeal}`).join(" ");
  const actualPath = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.yActual}`).join(" ");

  return (
    <>
      <path d={idealPath} fill="none" stroke="#d4d4d8" strokeWidth={1.25} strokeDasharray="3 4" />
      <path d={actualPath} fill="none" stroke="#e11d48" strokeWidth={2} />
      {points.map((p) => {
        const isHovered = hoveredBin === p.index;
        const isTraced = tracedBin === p.index;
        return (
          <g key={p.index}>
            {isHovered ? <line x1={p.x} y1={TOP} x2={p.x} y2={BASE_Y} stroke="#e4e4e7" strokeWidth={1} /> : null}
            <circle cx={p.x} cy={p.yActual} r={isTraced ? 5.5 : 3.5} fill="#e11d48" stroke={isTraced ? "#ffffff" : "none"} strokeWidth={isTraced ? 1.5 : 0} />
            <text x={p.x} y={p.yActual - 9} textAnchor="middle" className="fill-zinc-700 font-sans text-[10px] font-medium tabular-nums">
              {Math.round(p.actualRate * 100)}%
            </text>
            <rect
              tabIndex={0}
              role="button"
              aria-label={`Bin ${binLabel(p.index)}: actual upheld rate ${Math.round(p.actualRate * 100)}%, ideal ${Math.round(binMidpoint(p.index) * 100)}%, ${p.count} rulings`}
              x={p.x - COL_W / 2}
              y={TOP}
              width={COL_W}
              height={PLOT_H}
              fill="transparent"
              className="cursor-pointer"
              style={{ outline: "none" }}
              onFocus={(e) => {
                e.currentTarget.style.outline = "2px solid #e11d48";
                e.currentTarget.style.outlineOffset = "2px";
                onHover(p.index);
              }}
              onBlur={(e) => {
                e.currentTarget.style.outline = "none";
                onHover(null);
              }}
              onMouseEnter={() => onHover(p.index)}
              onMouseLeave={() => onHover(null)}
            />
          </g>
        );
      })}
    </>
  );
}

function BinTooltip({ variant, view, index }: { variant: ScoringVariant; view: ChartView; index: number }) {
  const b = variant.bins[index];
  const reversed = b.count - b.upheld - b.contested;
  const actualRate = b.count > 0 ? (b.upheld / b.count) * 100 : 0;
  const leftPct = (colCenterX(index) / VB_W) * 100;
  const align = index === 0 ? "0%" : index === BIN_COUNT - 1 ? "-100%" : "-50%";

  return (
    <div
      role="status"
      style={{ left: `${leftPct}%`, transform: `translateX(${align})` }}
      className="pointer-events-none absolute top-4 z-10 w-44 rounded-lg border border-zinc-200 bg-white p-2.5 text-[11px] shadow-lg shadow-zinc-900/10"
    >
      <p className="font-medium text-zinc-900">Score {binLabel(index)}</p>
      <dl className="mt-1.5 space-y-0.5">
        <div className="flex items-center justify-between gap-2">
          <dt className="text-zinc-500">Rulings</dt>
          <dd className="tabular-nums text-zinc-700">{b.count}</dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="text-zinc-500">Upheld</dt>
          <dd className="tabular-nums text-emerald-700">{b.upheld}</dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="text-zinc-500">Reversed</dt>
          <dd className="tabular-nums text-zinc-600">{reversed}</dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="text-zinc-500">Contested</dt>
          <dd className="tabular-nums text-amber-600">{b.contested}</dd>
        </div>
        {view === "calibration" ? (
          <div className="flex items-center justify-between gap-2 border-t border-zinc-200 pt-1">
            <dt className="text-zinc-500">Upheld rate</dt>
            <dd className="tabular-nums text-rose-600">{actualRate.toFixed(0)}%</dd>
          </div>
        ) : null}
      </dl>
    </div>
  );
}
