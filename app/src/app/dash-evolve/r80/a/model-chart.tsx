"use client";

import { useId, useState } from "react";
import {
  BUCKET_COUNT,
  bucketLabel,
  bucketMidpoint,
  computeModelStats,
  deltaVsBaselinePts,
  type ModelEntity,
} from "./data";

export type ChartView = "distribution" | "calibration";

const VB_W = 640;
const VB_H = 190;
const MARGIN_X = 10;
const TOP = 30;
const BAR_H = 118;
const BASE_Y = TOP + BAR_H; // 148
const LABEL_Y = BASE_Y + 24;
const GAP = 8;
const PLOT_W = VB_W - MARGIN_X * 2;
const BAR_W = (PLOT_W - GAP * (BUCKET_COUNT - 1)) / BUCKET_COUNT;

function barX(i: number) {
  return Math.round((MARGIN_X + i * (BAR_W + GAP)) * 100) / 100;
}
function barCenterX(i: number) {
  return Math.round((barX(i) + BAR_W / 2) * 100) / 100;
}

/**
 * The console's single dominant visualization. Two view modes read the SAME
 * per-bucket data two genuinely different ways: "distribution" plots raw
 * volume (stacked outcome counts per predicted-score bucket); "calibration"
 * plots accuracy (actual accept-rate per bucket against the y=x ideal), a
 * different y-axis unit entirely, not a rescale of the same bars.
 *
 * `highlightedBucket` is driven from OUTSIDE this component (a decision row
 * hovered/focused in the right-pane feed, see decision-panel.tsx) and is a
 * completely separate piece of state from this component's own `hovered`
 * (set only by hovering/focusing a bar directly, for the crosshair tooltip).
 * The two can be active at once, on different buckets, with no shared id.
 */
export function ModelChart({
  model,
  view,
  highlightedBucket,
}: {
  model: ModelEntity;
  view: ChartView;
  highlightedBucket: number | null;
}) {
  const [hovered, setHovered] = useState<number | null>(null);
  const titleId = useId();
  const stats = computeModelStats(model);
  const delta = deltaVsBaselinePts(model);

  const maxCount = Math.max(1, ...model.buckets.map((b) => b.count));

  const tooltipBucket = hovered ?? null;

  return (
    <div className="flex h-full min-w-0 flex-col">
      {/* @container: this stat strip responds to the CHART PANE's own rendered width (which
          varies a lot — it is the flexible middle of a 3-pane shell squeezed between two
          fixed-width rails), not the viewport, so a 4-up layout only kicks in once this pane
          itself has the room, never because the window happens to be wide while the pane stays
          narrow. */}
      <div className="@container grid grid-cols-12 gap-3 border-b border-white/10 p-4">
        <div className="col-span-6 min-w-0 @min-[560px]:col-span-3">
          <Stat label="Mean score" value={stats.meanScore.toFixed(2)} />
        </div>
        <div className="col-span-6 min-w-0 @min-[560px]:col-span-3">
          <Stat label="Calibration error" value={`${stats.calibrationErrorPct.toFixed(1)}%`} />
        </div>
        <div className="col-span-6 min-w-0 @min-[560px]:col-span-3">
          <Stat label="Accept rate" value={`${stats.acceptRatePct.toFixed(1)}%`} />
        </div>
        <div className="col-span-6 min-w-0 @min-[560px]:col-span-3">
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
            {view === "distribution"
              ? `Decision outcome counts by predicted score bucket for ${model.label}`
              : `Actual accept rate by predicted score bucket for ${model.label}, against the ideal diagonal`}
          </title>

          {/* baseline */}
          <line x1={MARGIN_X} y1={BASE_Y} x2={VB_W - MARGIN_X} y2={BASE_Y} stroke="#ffffff" strokeOpacity={0.12} strokeWidth={1} />

          {view === "distribution" ? (
            <DistributionBars model={model} maxCount={maxCount} hovered={hovered} highlighted={highlightedBucket} onHover={setHovered} />
          ) : (
            <CalibrationCurve model={model} hovered={hovered} highlighted={highlightedBucket} onHover={setHovered} />
          )}

          {model.buckets.map((b) => (
            <text
              key={b.index}
              x={barCenterX(b.index)}
              y={LABEL_Y}
              textAnchor="middle"
              className="fill-zinc-400 font-sans text-[10px] tabular-nums"
            >
              {(b.index / BUCKET_COUNT).toFixed(1)}
            </text>
          ))}
          <text x={VB_W / 2} y={VB_H - 2} textAnchor="middle" className="fill-zinc-400 font-sans text-[9.5px] uppercase tracking-wider">
            Predicted match score
          </text>
        </svg>

        {tooltipBucket !== null ? (
          <BucketTooltip model={model} view={view} index={tooltipBucket} />
        ) : null}
      </div>
    </div>
  );
}

function Stat({ label, value, tone = "default" }: { label: string; value: string; tone?: "default" | "emerald" | "rose" | "zinc" }) {
  const toneClass =
    tone === "emerald" ? "text-emerald-400" : tone === "rose" ? "text-rose-400" : tone === "zinc" ? "text-zinc-400" : "text-zinc-50";
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">{label}</p>
      <p className={`mt-0.5 truncate text-[18px] font-semibold tabular-nums ${toneClass}`}>{value}</p>
    </div>
  );
}

function DistributionBars({
  model,
  maxCount,
  hovered,
  highlighted,
  onHover,
}: {
  model: ModelEntity;
  maxCount: number;
  hovered: number | null;
  highlighted: number | null;
  onHover: (i: number | null) => void;
}) {
  return (
    <>
      {model.buckets.map((b) => {
        const x = barX(b.index);
        const declined = b.count - b.accepted - b.disputed;
        const totalH = Math.round((b.count / maxCount) * BAR_H * 100) / 100;
        const acceptedH = b.count > 0 ? Math.round((b.accepted / b.count) * totalH * 100) / 100 : 0;
        const disputedH = b.count > 0 ? Math.round((b.disputed / b.count) * totalH * 100) / 100 : 0;
        const declinedH = Math.round((totalH - acceptedH - disputedH) * 100) / 100;

        const yAccepted = BASE_Y - acceptedH;
        const yDeclined = yAccepted - declinedH;
        const yDisputed = yDeclined - disputedH;
        const topY = BASE_Y - totalH;
        const isActive = hovered === b.index;
        const isCrossHighlighted = highlighted === b.index;

        return (
          <g key={b.index}>
            {isActive ? (
              <rect x={x - 3} y={TOP} width={BAR_W + 6} height={BAR_H} className="fill-white/[0.04]" />
            ) : null}
            {b.count > 0 ? (
              <>
                <rect x={x} y={yAccepted} width={BAR_W} height={Math.max(0, acceptedH)} className="fill-emerald-500/80" />
                <rect x={x} y={yDeclined} width={BAR_W} height={Math.max(0, declinedH)} className="fill-zinc-500/70" />
                <rect x={x} y={yDisputed} width={BAR_W} height={Math.max(0, disputedH)} className="fill-amber-400/85" />
              </>
            ) : null}
            {isCrossHighlighted ? (
              <rect
                x={x - 2}
                y={topY - 2}
                width={BAR_W + 4}
                height={totalH + 2}
                rx={2}
                fill="none"
                stroke="#fb7185"
                strokeWidth={2}
              />
            ) : null}
            <text x={barCenterX(b.index)} y={topY - 6} textAnchor="middle" className="fill-zinc-400 font-sans text-[10.5px] font-medium tabular-nums">
              {b.count}
            </text>
            <rect
              tabIndex={0}
              role="button"
              aria-label={`Bucket ${bucketLabel(b.index)}: ${b.count} decisions, ${b.accepted} accepted, ${declined} declined, ${b.disputed} disputed`}
              x={x}
              y={TOP}
              width={BAR_W}
              height={BAR_H}
              fill="transparent"
              className="cursor-pointer focus-visible:outline-2 outline-offset-2 outline-rose-400"
              onMouseEnter={() => onHover(b.index)}
              onMouseLeave={() => onHover(null)}
              onFocus={() => onHover(b.index)}
              onBlur={() => onHover(null)}
            />
          </g>
        );
      })}
    </>
  );
}

function CalibrationCurve({
  model,
  hovered,
  highlighted,
  onHover,
}: {
  model: ModelEntity;
  hovered: number | null;
  highlighted: number | null;
  onHover: (i: number | null) => void;
}) {
  const points = model.buckets.map((b) => {
    const mid = bucketMidpoint(b.index);
    const actualRate = b.count > 0 ? b.accepted / b.count : 0;
    const x = barCenterX(b.index);
    const yIdeal = Math.round((BASE_Y - mid * BAR_H) * 100) / 100;
    const yActual = Math.round((BASE_Y - actualRate * BAR_H) * 100) / 100;
    return { index: b.index, x, yIdeal, yActual, actualRate, count: b.count };
  });

  const idealPath = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.yIdeal}`).join(" ");
  const actualPath = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.yActual}`).join(" ");

  return (
    <>
      <path d={idealPath} fill="none" stroke="#71717a" strokeWidth={1.25} strokeDasharray="3 4" />
      <path d={actualPath} fill="none" stroke="#fb7185" strokeWidth={2} />
      {points.map((p) => {
        const isActive = hovered === p.index;
        const isCrossHighlighted = highlighted === p.index;
        return (
          <g key={p.index}>
            {isActive ? <line x1={p.x} y1={TOP} x2={p.x} y2={BASE_Y} stroke="#ffffff" strokeOpacity={0.1} strokeWidth={1} /> : null}
            <circle cx={p.x} cy={p.yActual} r={isCrossHighlighted ? 5.5 : 3.5} fill="#fb7185" stroke={isCrossHighlighted ? "#09090b" : "none"} strokeWidth={isCrossHighlighted ? 1.5 : 0} />
            <text x={p.x} y={p.yActual - 9} textAnchor="middle" className="fill-zinc-300 font-sans text-[10px] font-medium tabular-nums">
              {Math.round(p.actualRate * 100)}%
            </text>
            <rect
              tabIndex={0}
              role="button"
              aria-label={`Bucket ${bucketLabel(p.index)}: actual accept rate ${Math.round(p.actualRate * 100)}%, ideal ${Math.round(bucketMidpoint(p.index) * 100)}%, ${p.count} decisions`}
              x={p.x - BAR_W / 2}
              y={TOP}
              width={BAR_W}
              height={BAR_H}
              fill="transparent"
              className="cursor-pointer focus-visible:outline-2 outline-offset-2 outline-rose-400"
              onMouseEnter={() => onHover(p.index)}
              onMouseLeave={() => onHover(null)}
              onFocus={() => onHover(p.index)}
              onBlur={() => onHover(null)}
            />
          </g>
        );
      })}
    </>
  );
}

function BucketTooltip({ model, view, index }: { model: ModelEntity; view: ChartView; index: number }) {
  const b = model.buckets[index];
  const declined = b.count - b.accepted - b.disputed;
  const actualRate = b.count > 0 ? (b.accepted / b.count) * 100 : 0;
  const leftPct = (barCenterX(index) / VB_W) * 100;
  const align = index === 0 ? "0%" : index === BUCKET_COUNT - 1 ? "-100%" : "-50%";

  return (
    <div
      role="status"
      style={{ left: `${leftPct}%`, transform: `translateX(${align})` }}
      className="pointer-events-none absolute top-4 z-10 w-44 rounded-lg border border-white/10 bg-zinc-800 p-2.5 text-[11px] shadow-xl shadow-black/40"
    >
      <p className="font-medium text-zinc-100">Score {bucketLabel(index)}</p>
      <dl className="mt-1.5 space-y-0.5">
        <div className="flex items-center justify-between gap-2">
          <dt className="text-zinc-400">Decisions</dt>
          <dd className="tabular-nums text-zinc-200">{b.count}</dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="text-zinc-400">Accepted</dt>
          <dd className="tabular-nums text-emerald-400">{b.accepted}</dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="text-zinc-400">Declined</dt>
          <dd className="tabular-nums text-zinc-300">{declined}</dd>
        </div>
        <div className="flex items-center justify-between gap-2">
          <dt className="text-zinc-400">Disputed</dt>
          <dd className="tabular-nums text-amber-400">{b.disputed}</dd>
        </div>
        {view === "calibration" ? (
          <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-1">
            <dt className="text-zinc-400">Accept rate</dt>
            <dd className="tabular-nums text-rose-400">{actualRate.toFixed(0)}%</dd>
          </div>
        ) : null}
      </dl>
    </div>
  );
}
