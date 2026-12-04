"use client";

import { useMemo, useState } from "react";
import { TrendingDown } from "lucide-react";
import type { FunnelStat, StageId } from "../lib/data";
import { formatCount, formatPercent } from "../lib/data";
import { Card, FieldLabel, FOCUS_RING_CLASS, TRANSITION } from "./ui";

/**
 * The page's dominant visualization: a generative-SVG funnel (deterministic trapezoid geometry,
 * all coordinates rounded to 2 decimals) with the headline count + conversion-from-previous
 * printed as permanent HTML text under every segment — never hover-only. Hovering or focusing one
 * of those same label buttons is the chart's "crosshair": it highlights that segment in the SVG
 * and swaps the single FunnelInspector panel on the right to that stage's drill-down. There is no
 * per-segment floating tooltip anywhere — one shared panel, in normal layout flow, is the only
 * thing that changes.
 */

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

interface SegmentGeometry {
  id: StageId;
  points: string;
  midX: number;
}

const VIEW_W = 1000;
const VIEW_H = 200;
const PAD_X = 20;
const CENTER_Y = 100;
const MAX_HALF = 86;
// A presentational floor only — the printed numbers below each segment are always the real
// counts. Without it the Hired segment (2 of 44) would collapse to a sliver too thin to see or
// aim a pointer at.
const MIN_HALF = 10;

function buildFunnelGeometry(stats: FunnelStat[]): SegmentGeometry[] {
  const n = stats.length;
  const usableWidth = VIEW_W - PAD_X * 2;
  const segW = usableWidth / n;
  const maxCount = stats[0]?.count ?? 0;

  const halves = stats.map((s) => {
    const raw = maxCount > 0 ? (s.count / maxCount) * MAX_HALF : MIN_HALF;
    return round2(Math.max(MIN_HALF, raw));
  });

  const xs: number[] = [];
  for (let i = 0; i <= n; i++) xs.push(round2(PAD_X + i * segW));

  return stats.map((s, i) => {
    const x0 = xs[i];
    const x1 = xs[i + 1];
    const leftHalf = halves[i];
    const rightHalf = i < n - 1 ? halves[i + 1] : halves[i];
    const topLeft = round2(CENTER_Y - leftHalf);
    const bottomLeft = round2(CENTER_Y + leftHalf);
    const topRight = round2(CENTER_Y - rightHalf);
    const bottomRight = round2(CENTER_Y + rightHalf);
    const midX = round2((x0 + x1) / 2);
    return {
      id: s.stage.id,
      points: `${x0},${topLeft} ${x1},${topRight} ${x1},${bottomRight} ${x0},${bottomLeft}`,
      midX,
    };
  });
}

const FILL_CLASSES = ["fill-rose-500", "fill-rose-400", "fill-rose-400/85", "fill-rose-300/75", "fill-rose-300/60"];

function buildAriaLabel(s: FunnelStat, idx: number, stats: FunnelStat[]): string {
  const base = `${s.stage.label}: ${formatCount(s.count)} candidates reached this stage, ${formatPercent(s.pctOfFirst)} of sourced volume.`;
  if (idx === 0) return `${base} This is the funnel's starting volume.`;
  return `${base} ${formatPercent(s.pctOfPrevious)} converted from ${stats[idx - 1].stage.label}.`;
}

export function FunnelChart({ stats }: { stats: FunnelStat[] }) {
  const [activeId, setActiveId] = useState<StageId | null>(null);
  const geometry = useMemo(() => buildFunnelGeometry(stats), [stats]);
  const empty = (stats[0]?.count ?? 0) === 0;

  return (
    <Card>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold text-zinc-50 sm:text-xl">Hiring funnel</h2>
        <p className="text-xs font-normal text-zinc-400">Sourced to Hired, cumulative reach per stage</p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          {empty ? (
            <div
              role="status"
              className="flex h-36 items-center justify-center rounded-xl border border-dashed border-white/15 px-4 text-center text-sm font-normal text-zinc-400 sm:h-40"
            >
              No candidates match the current filters.
            </div>
          ) : (
            <svg
              viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
              className="h-36 w-full sm:h-40"
              role="img"
              aria-hidden="true"
              focusable="false"
            >
              {geometry.map((seg, i) => (
                <polygon
                  key={seg.id}
                  points={seg.points}
                  className={`transition-colors duration-150 motion-reduce:transition-none ${
                    activeId === seg.id ? "fill-rose-300" : FILL_CLASSES[i]
                  }`}
                  stroke="#09090b"
                  strokeWidth={2}
                />
              ))}
              {geometry.map((seg) =>
                activeId === seg.id ? (
                  <line
                    key={`${seg.id}-cross`}
                    x1={seg.midX}
                    x2={seg.midX}
                    y1={6}
                    y2={194}
                    stroke="#fda4af"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                  />
                ) : null,
              )}
            </svg>
          )}

          <div className="mt-3 grid grid-cols-5 gap-1.5 sm:gap-3">
            {stats.map((s, i) => {
              const active = activeId === s.stage.id;
              return (
                <button
                  key={s.stage.id}
                  type="button"
                  onMouseEnter={() => setActiveId(s.stage.id)}
                  onMouseLeave={() => setActiveId((cur) => (cur === s.stage.id ? null : cur))}
                  onFocus={() => setActiveId(s.stage.id)}
                  onBlur={() => setActiveId((cur) => (cur === s.stage.id ? null : cur))}
                  className={`${FOCUS_RING_CLASS} ${TRANSITION} flex min-w-0 flex-col items-start gap-1 rounded-xl border px-2 py-2.5 text-left sm:px-3 sm:py-3 ${
                    active ? "border-rose-400/40 bg-rose-400/10" : "border-white/10 bg-white/5 hover:border-white/20"
                  }`}
                >
                  {/* No separate `aria-label` here on purpose: this button already has visible
                     text (stage name, count, conversion line), so the accessible name is just that
                     visible content, with one `sr-only` span of extra detail appended after it —
                     never a replacement sentence that could stop containing the visible text. */}
                  <span className="truncate text-[10px] font-medium uppercase tracking-[0.06em] text-zinc-400 sm:text-[11px]">
                    {s.stage.label}
                  </span>
                  <span className="text-base font-semibold tabular-nums text-zinc-50 sm:text-2xl">{formatCount(s.count)}</span>
                  <span className="truncate text-[10px] font-normal tabular-nums text-rose-400 sm:text-[11px]">
                    {i === 0 ? "Starting volume" : `${formatPercent(s.pctOfPrevious)} conv.`}
                  </span>
                  <span className="sr-only">{" "}{buildAriaLabel(s, i, stats)}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="min-w-0 lg:col-span-4">
          <div className="h-full rounded-xl border border-white/10 bg-white/5 p-4">
            <FunnelInspector stats={stats} activeId={activeId} />
          </div>
        </div>
      </div>
    </Card>
  );
}

function FunnelInspector({ stats, activeId }: { stats: FunnelStat[]; activeId: StageId | null }) {
  const idx = stats.findIndex((s) => s.stage.id === activeId);
  const active = idx >= 0 ? stats[idx] : null;

  if (!active) {
    const first = stats[0];
    const last = stats[stats.length - 1];
    const overall = first.count > 0 ? last.count / first.count : null;
    return (
      <div className="flex h-full flex-col justify-center gap-2">
        <FieldLabel>Overall conversion</FieldLabel>
        <p className="text-sm font-normal text-zinc-400">
          <span className="text-2xl font-semibold tabular-nums text-zinc-50">{formatPercent(overall)}</span> of sourced
          candidates reach Hired.
        </p>
        <p className="text-xs font-normal text-zinc-400">
          Hover or focus a stage above for its stage-over-stage breakdown.
        </p>
      </div>
    );
  }

  const isFirst = idx === 0;
  const prevLabel = isFirst ? null : stats[idx - 1].stage.label;

  return (
    <div className="flex h-full flex-col gap-2.5">
      <FieldLabel>{active.stage.label} detail</FieldLabel>
      <p className="text-xs font-normal leading-relaxed text-zinc-400">{active.stage.description}</p>
      <dl className="mt-1 grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
        <dt className="text-[10px] font-medium uppercase tracking-[0.06em] text-zinc-400">Reached stage</dt>
        <dd className="text-right font-semibold tabular-nums text-zinc-50">{formatCount(active.count)}</dd>
        <dt className="text-[10px] font-medium uppercase tracking-[0.06em] text-zinc-400">Currently here</dt>
        <dd className="text-right font-semibold tabular-nums text-zinc-50">{formatCount(active.snapshotCount)}</dd>
        <dt className="text-[10px] font-medium uppercase tracking-[0.06em] text-zinc-400">Of sourced</dt>
        <dd className="text-right font-semibold tabular-nums text-zinc-50">{formatPercent(active.pctOfFirst)}</dd>
        <dt className="text-[10px] font-medium uppercase tracking-[0.06em] text-zinc-400">From previous</dt>
        <dd className="text-right font-semibold tabular-nums text-zinc-50">
          {isFirst ? "—" : formatPercent(active.pctOfPrevious)}
        </dd>
      </dl>
      {!isFirst && active.dropOff !== null && active.dropOff > 0 ? (
        <p className="mt-0.5 flex items-start gap-1.5 text-xs font-normal text-amber-400">
          <TrendingDown className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {formatCount(active.dropOff)} candidates did not advance past {prevLabel}.
        </p>
      ) : null}
    </div>
  );
}
