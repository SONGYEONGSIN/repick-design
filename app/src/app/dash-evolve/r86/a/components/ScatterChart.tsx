"use client";

import { useEffect, useRef, useState } from "react";
import { FOCUS_RING, GradeShape } from "./ui";
import { formatUSD, formatDays, GRADE_ORDER, type ChartOutliers, type Comp, type ConditionGrade, type Period } from "../lib/data";

const DOMAIN_DAYS_MAX = 130;
const DOMAIN_PRICE_MAX = 220;
const HEIGHT = 360;
const MARGIN = { top: 20, right: 20, bottom: 32, left: 48 };
const X_TICKS = [0, 30, 60, 90, 120];
const Y_TICKS = [0, 50, 100, 150, 200];

const PERIOD_OPTIONS: { key: Period; label: string }[] = [
  { key: "30", label: "30D" },
  { key: "90", label: "90D" },
  { key: "all", label: "All time" },
];

function useMeasuredWidth(defaultWidth: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(defaultWidth);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width;
      if (!w) return;
      setWidth((prev) => (Math.abs(prev - w) > 1 ? Math.round(w) : prev));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

interface PlottedComp extends Comp {
  cx: number;
  cy: number;
}

export function ScatterChart({
  comps,
  totalCount,
  floorPrice,
  outliers,
  pinnedId,
  onPin,
  period,
  onPeriodChange,
  activeGrades,
  onToggleGrade,
}: {
  comps: Comp[];
  totalCount: number;
  floorPrice: number;
  outliers: ChartOutliers;
  pinnedId: string | null;
  onPin: (id: string) => void;
  period: Period;
  onPeriodChange: (p: Period) => void;
  activeGrades: Set<ConditionGrade>;
  onToggleGrade: (g: ConditionGrade) => void;
}) {
  const [wrapRef, width] = useMeasuredWidth(640);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const plotW = Math.max(40, width - MARGIN.left - MARGIN.right);
  const plotH = HEIGHT - MARGIN.top - MARGIN.bottom;

  function xFor(days: number) {
    const t = Math.min(1, days / DOMAIN_DAYS_MAX);
    return Math.round((MARGIN.left + t * plotW) * 100) / 100;
  }
  function yFor(price: number) {
    const t = Math.min(1, price / DOMAIN_PRICE_MAX);
    return Math.round((MARGIN.top + plotH - t * plotH) * 100) / 100;
  }

  const plotted: PlottedComp[] = comps.map((c) => ({ ...c, cx: xFor(c.daysOnMarket), cy: yFor(c.price) }));

  const floorY = yFor(floorPrice);
  const hovered = plotted.find((p) => p.id === hoveredId) ?? null;

  function labelAnchor(cx: number, cy: number) {
    const anchorEnd = cx > MARGIN.left + plotW * 0.62;
    const below = cy < MARGIN.top + 44;
    return {
      textAnchor: anchorEnd ? ("end" as const) : ("start" as const),
      dx: anchorEnd ? -10 : 10,
      dy: below ? 18 : -12,
    };
  }

  const staleP = outliers.stale ? plotted.find((p) => p.id === outliers.stale?.id) : null;
  const fastP = outliers.fast ? plotted.find((p) => p.id === outliers.fast?.id) : null;

  // The card around this chart clips overflow for its rounded corners, so a
  // tooltip anchored above/centered on a point near an edge would otherwise be
  // silently cut off. Flip the anchor toward the chart's interior instead.
  function tooltipPlacement(p: PlottedComp) {
    const below = p.cy < MARGIN.top + 50;
    const leftEdge = p.cx < MARGIN.left + 60;
    const rightEdge = p.cx > MARGIN.left + plotW - 60;
    const translateX = leftEdge ? "0%" : rightEdge ? "-100%" : "-50%";
    const translateY = below ? "16px" : "calc(-100% - 12px)";
    return { left: p.cx, top: p.cy, transform: `translate(${translateX}, ${translateY})` };
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 border-b border-zinc-200 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="px-1 text-sm font-semibold text-zinc-900">Price vs. days on market</h2>
          <div role="group" aria-label="Chart period" className="flex items-center gap-0.5 rounded-lg border border-zinc-200 bg-zinc-50 p-0.5">
            {PERIOD_OPTIONS.map((opt) => {
              const isActive = period === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onPeriodChange(opt.key)}
                  className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium ${FOCUS_RING} ${
                    isActive ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600 hover:text-zinc-900"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <p className="text-xs font-normal tabular-nums text-zinc-500">
            {plotted.length} of {totalCount} comps shown · Floor <span className="font-semibold text-zinc-700">{formatUSD(floorPrice)}</span>
          </p>
          <div className="flex flex-wrap items-center gap-1.5">
            {GRADE_ORDER.map((g) => {
              const pressed = activeGrades.has(g);
              return (
                <button
                  key={g}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => onToggleGrade(g)}
                  className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium ${FOCUS_RING} ${
                    pressed ? "border-zinc-200 bg-white text-zinc-700" : "border-zinc-100 bg-zinc-50 text-zinc-500"
                  }`}
                >
                  <GradeShape grade={g} size={8} />
                  Grade {g}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <figure className="relative min-h-0 flex-1 p-3">
        <figcaption className="sr-only">
          Scatter plot of price versus days on market for {plotted.length} comps. The full comp list, with the same price, grade, days-on-market and
          channel values, is available as a sortable list in the comp listings panel.
        </figcaption>
        <div ref={wrapRef} className="relative h-full w-full">
          <svg viewBox={`0 0 ${width} ${HEIGHT}`} width="100%" height={HEIGHT} className="block overflow-visible">
            <defs>
              <linearGradient id="r86a-above-floor" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#4f46e5" stopOpacity="0.18" />
                <stop offset="1" stopColor="#4f46e5" stopOpacity="0.02" />
              </linearGradient>
            </defs>

            {/* Above-floor band */}
            {floorY > MARGIN.top && <rect x={MARGIN.left} y={MARGIN.top} width={plotW} height={Math.max(0, floorY - MARGIN.top)} fill="url(#r86a-above-floor)" />}

            {/* Gridlines + axis ticks */}
            {Y_TICKS.map((v) => {
              const y = yFor(v);
              return (
                <g key={`y-${v}`}>
                  <line x1={MARGIN.left} y1={y} x2={MARGIN.left + plotW} y2={y} className="stroke-zinc-100" strokeWidth={1} />
                  <text x={MARGIN.left - 8} y={y} textAnchor="end" dominantBaseline="middle" className="fill-zinc-500 text-[10px] font-normal tabular-nums">
                    {formatUSD(v)}
                  </text>
                </g>
              );
            })}
            {X_TICKS.map((v) => {
              const x = xFor(v);
              return (
                <g key={`x-${v}`}>
                  <text x={x} y={HEIGHT - MARGIN.bottom + 18} textAnchor="middle" className="fill-zinc-500 text-[10px] font-normal tabular-nums">
                    {formatDays(v)}
                  </text>
                </g>
              );
            })}
            <text x={MARGIN.left + plotW / 2} y={HEIGHT - 4} textAnchor="middle" className="fill-zinc-500 text-[10px] font-normal uppercase tracking-wide">
              Days on market
            </text>
            <text x={14} y={MARGIN.top + plotH / 2} textAnchor="middle" className="fill-zinc-500 text-[10px] font-normal uppercase tracking-wide" transform={`rotate(-90 14 ${MARGIN.top + plotH / 2})`}>
              Price
            </text>

            {/* Floor line */}
            <line x1={MARGIN.left} y1={floorY} x2={MARGIN.left + plotW} y2={floorY} className="stroke-indigo-400" strokeWidth={1.5} strokeDasharray="5 4" />
            <text x={MARGIN.left + plotW} y={floorY - 6} textAnchor="end" className="fill-indigo-700 text-[11px] font-medium tabular-nums">
              Floor · {formatUSD(floorPrice)}
            </text>

            {/* Crosshair for hovered point (ephemeral — never touches pin state) */}
            {hovered && (
              <g aria-hidden="true">
                <line x1={hovered.cx} y1={MARGIN.top} x2={hovered.cx} y2={hovered.cy} className="stroke-zinc-300" strokeWidth={1} strokeDasharray="3 3" />
                <line x1={MARGIN.left} y1={hovered.cy} x2={hovered.cx} y2={hovered.cy} className="stroke-zinc-300" strokeWidth={1} strokeDasharray="3 3" />
              </g>
            )}

            {/* Outlier callouts — persistent text, not hover-only */}
            {staleP &&
              (() => {
                const a = labelAnchor(staleP.cx, staleP.cy);
                return (
                  <text x={staleP.cx + a.dx} y={staleP.cy + a.dy} textAnchor={a.textAnchor} className="fill-indigo-700 text-[10px] font-medium">
                    Stale premium · {formatDays(staleP.daysOnMarket)} unsold
                  </text>
                );
              })()}
            {fastP &&
              (() => {
                const a = labelAnchor(fastP.cx, fastP.cy);
                return (
                  <text x={fastP.cx + a.dx} y={fastP.cy + a.dy} textAnchor={a.textAnchor} className="fill-indigo-700 text-[10px] font-medium">
                    Fast sale · {formatUSD(fastP.price)} at day {fastP.daysOnMarket}
                  </text>
                );
              })()}

            {/* Points */}
            {plotted.map((p) => {
              const isPinned = p.id === pinnedId;
              const label = `${p.title}, grade ${p.grade}, ${formatUSD(p.price)}, ${formatDays(p.daysOnMarket)} on ${p.channel}.${isPinned ? " Currently pinned." : ""}`;
              return (
                <g
                  key={p.id}
                  tabIndex={0}
                  role="button"
                  aria-label={label}
                  onClick={() => onPin(p.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onPin(p.id);
                    }
                  }}
                  onMouseEnter={() => setHoveredId(p.id)}
                  onMouseLeave={() => setHoveredId((cur) => (cur === p.id ? null : cur))}
                  onFocus={() => setHoveredId(p.id)}
                  onBlur={() => setHoveredId((cur) => (cur === p.id ? null : cur))}
                  className={`cursor-pointer ${FOCUS_RING}`}
                >
                  <Marker grade={p.grade} cx={p.cx} cy={p.cy} />
                  {isPinned && <circle cx={p.cx} cy={p.cy} r={9} className="fill-none stroke-indigo-700" strokeWidth={2} />}
                  <circle cx={p.cx} cy={p.cy} r={11} fill="transparent" />
                </g>
              );
            })}
          </svg>

          {hovered && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute z-10 w-max max-w-[220px] rounded-lg bg-zinc-900 px-2.5 py-2 text-xs text-white shadow-lg motion-reduce:transition-none"
              style={tooltipPlacement(hovered)}
            >
              <p className="font-medium leading-snug">{hovered.title}</p>
              <p className="mt-0.5 tabular-nums text-zinc-300">
                {formatUSD(hovered.price)} · {formatDays(hovered.daysOnMarket)} · {hovered.channel}
              </p>
            </div>
          )}
        </div>
      </figure>
    </div>
  );
}

function r2(n: number): number {
  return Math.round(n * 100) / 100;
}

function Marker({ grade, cx, cy }: { grade: ConditionGrade; cx: number; cy: number }) {
  switch (grade) {
    case "A":
      return <circle cx={cx} cy={cy} r={5} className="fill-indigo-600 stroke-white" strokeWidth={1} />;
    case "B":
      return <rect x={r2(cx - 4.5)} y={r2(cy - 4.5)} width={9} height={9} rx={1.5} className="fill-indigo-600 stroke-white" strokeWidth={1} fillOpacity={0.85} />;
    case "C":
      return <rect x={r2(cx - 4)} y={r2(cy - 4)} width={8} height={8} rx={1.2} transform={`rotate(45 ${cx} ${cy})`} className="fill-zinc-500 stroke-white" strokeWidth={1} fillOpacity={0.8} />;
    case "D":
      return (
        <polygon
          points={`${cx},${r2(cy - 6)} ${r2(cx + 5.2)},${r2(cy + 4)} ${r2(cx - 5.2)},${r2(cy + 4)}`}
          className="fill-zinc-500 stroke-white"
          strokeWidth={1}
          fillOpacity={0.65}
        />
      );
  }
}
