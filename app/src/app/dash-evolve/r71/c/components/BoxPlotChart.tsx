"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { type Period, type Tier, computeTierStats } from "../lib/data";

// VB_W doubles as the SVG's actual pixel width (see the `width={VB_W}` prop below), so it must
// fit inside the card's content box at the narrowest *desktop* widths the gate checks (it found
// 31-47px of table-overflow at 1264-1280px with the previous 680 value: sidebar 240 + rail 300 +
// canvas padding 48 + card padding 40 leaves ~634-650px there) — not just look right at 1920.
// Narrower than that, the chart's own local horizontal scroll (see the overflow-x-auto wrapper
// below) takes over, which is intended for mobile.
const VB_W = 560;
const PLOT_LEFT = 150;
const PLOT_RIGHT = 536;
const PLOT_TOP = 40;
const ROW_H = 58;
const ROW_GAP = 14;

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function statusTone(pct: number): { label: string; className: string } {
  if (pct > 105) return { label: "Over target", className: "fill-rose-400" };
  if (pct >= 90) return { label: "Near target", className: "fill-amber-300" };
  return { label: "Under target", className: "fill-emerald-400" };
}

export default function BoxPlotChart({ period }: { period: Period }) {
  const uid = useId();
  const [hoveredTier, setHoveredTier] = useState<Tier | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollState, setScrollState] = useState({ canLeft: false, canRight: false });

  const updateScrollState = useRef(() => {
    const el = scrollRef.current;
    if (!el) return;
    setScrollState({
      canLeft: el.scrollLeft > 2,
      canRight: el.scrollLeft + el.clientWidth < el.scrollWidth - 2,
    });
  });

  useEffect(() => {
    updateScrollState.current();
    const el = scrollRef.current;
    if (!el) return;
    const onResize = () => updateScrollState.current();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [period]);

  const tierStats = useMemo(() => computeTierStats(period), [period]);

  const domainMax = useMemo(() => {
    const max = Math.max(...tierStats.map((t) => t.stats.max));
    return Math.ceil((max + 2) / 10) * 10;
  }, [tierStats]);

  const plotWidth = PLOT_RIGHT - PLOT_LEFT;
  const xScale = (v: number) => round2(PLOT_LEFT + (v / domainMax) * plotWidth);

  const numRows = tierStats.length;
  const plotBottom = PLOT_TOP + numRows * ROW_H + (numRows - 1) * ROW_GAP;
  const svgHeight = plotBottom + 14;

  const ticks = useMemo(() => {
    const out: number[] = [];
    for (let v = 0; v <= domainMax; v += 10) out.push(v);
    return out;
  }, [domainMax]);

  const hovered = hoveredTier ? tierStats.find((t) => t.tier === hoveredTier) ?? null : null;
  const statusMessage = hovered
    ? hovered.outliers.length > 0
      ? `${hovered.tier} tier, ${hovered.n} completed reviews this period. ${hovered.outliers.length} statistical outlier${hovered.outliers.length > 1 ? "s" : ""}: ${hovered.outliers
          .map((o) => `${o.vendor} at ${o.value} days`)
          .join(", ")}.`
      : `${hovered.tier} tier, ${hovered.n} completed reviews this period. No statistical outliers (1.5×IQR rule).`
    : "Hover or focus a tier's row to reveal outlier detail for that distribution.";

  return (
    <div>
      <div className="relative">
        <div
          ref={scrollRef}
          onScroll={() => updateScrollState.current()}
          className="overflow-x-auto"
        >
          <svg
            viewBox={`0 0 ${VB_W} ${svgHeight}`}
            width={VB_W}
            height={svgHeight}
            role="img"
            aria-label={`Box plot of vendor security review response time in days, grouped by risk tier, for the ${period === "quarter" ? "current quarter" : "trailing twelve months"}.`}
            className="block"
            style={{ minWidth: VB_W }}
          >
        {/* axis ticks + gridlines */}
        {ticks.map((t) => (
          <g key={t}>
            <line
              x1={xScale(t)}
              x2={xScale(t)}
              y1={PLOT_TOP - 8}
              y2={plotBottom}
              className={t === 0 ? "stroke-zinc-700" : "stroke-zinc-800"}
              strokeWidth={1}
            />
            <text
              x={xScale(t)}
              y={PLOT_TOP - 16}
              textAnchor="middle"
              className="fill-zinc-400 font-mono tabular-nums"
              style={{ fontSize: 10 }}
            >
              {t}
            </text>
          </g>
        ))}
        <text
          x={PLOT_RIGHT}
          y={PLOT_TOP - 28}
          textAnchor="end"
          className="fill-zinc-400"
          style={{ fontSize: 10 }}
        >
          days to complete
        </text>

        {tierStats.map((ts, i) => {
          const y0 = PLOT_TOP + i * (ROW_H + ROW_GAP);
          const centerY = y0 + 17;
          const boxTop = y0 + 6;
          const boxBottom = y0 + 28;
          const capHalf = 7;
          const isActive = hoveredTier === ts.tier;
          const tone = statusTone(ts.medianPctOfTarget);
          const rowId = `${uid}-${ts.tier}`;

          return (
            <g key={ts.tier}>
              {/* tier label */}
              <text x={20} y={centerY - 3} className="fill-zinc-200 font-medium" style={{ fontSize: 13 }}>
                {ts.tier}
                <tspan className="fill-zinc-400" style={{ fontSize: 10 }}> · n={ts.n}</tspan>
              </text>
              <text x={20} y={centerY + 15} style={{ fontSize: 10.5 }}>
                <tspan className={tone.className} style={{ fontWeight: 500 }}>
                  {ts.medianPctOfTarget}% of {ts.target}d target
                </tspan>
              </text>

              {/* whiskers */}
              <line x1={xScale(ts.stats.min)} x2={xScale(ts.stats.q1)} y1={centerY} y2={centerY} className="stroke-rose-300/70" strokeWidth={1.5} />
              <line x1={xScale(ts.stats.q3)} x2={xScale(ts.stats.max)} y1={centerY} y2={centerY} className="stroke-rose-300/70" strokeWidth={1.5} />
              <line x1={xScale(ts.stats.min)} x2={xScale(ts.stats.min)} y1={centerY - capHalf} y2={centerY + capHalf} className="stroke-rose-300/70" strokeWidth={1.5} />
              <line x1={xScale(ts.stats.max)} x2={xScale(ts.stats.max)} y1={centerY - capHalf} y2={centerY + capHalf} className="stroke-rose-300/70" strokeWidth={1.5} />

              {/* box (Q1–Q3) */}
              <rect
                x={xScale(ts.stats.q1)}
                y={boxTop}
                width={round2(xScale(ts.stats.q3) - xScale(ts.stats.q1))}
                height={boxBottom - boxTop}
                rx={3}
                className="fill-rose-500/25 stroke-rose-400/80"
                strokeWidth={1.5}
              />
              {/* median line */}
              <line
                x1={xScale(ts.stats.median)}
                x2={xScale(ts.stats.median)}
                y1={boxTop}
                y2={boxBottom}
                className="stroke-rose-200"
                strokeWidth={2.5}
              />

              {/* permanent five-number labels */}
              <text x={xScale(ts.stats.min)} y={y0 + 47} textAnchor="middle" className="fill-zinc-400 font-mono tabular-nums" style={{ fontSize: 10 }}>{ts.stats.min}</text>
              <text x={xScale(ts.stats.q1)} y={y0 + 47} textAnchor="middle" className="fill-zinc-400 font-mono tabular-nums" style={{ fontSize: 10 }}>{ts.stats.q1}</text>
              <text x={xScale(ts.stats.median)} y={y0 + 47} textAnchor="middle" className="fill-zinc-50 font-mono tabular-nums" style={{ fontSize: 11, fontWeight: 600 }}>{ts.stats.median}</text>
              <text x={xScale(ts.stats.q3)} y={y0 + 47} textAnchor="middle" className="fill-zinc-400 font-mono tabular-nums" style={{ fontSize: 10 }}>{ts.stats.q3}</text>
              <text x={xScale(ts.stats.max)} y={y0 + 47} textAnchor="middle" className="fill-zinc-400 font-mono tabular-nums" style={{ fontSize: 10 }}>{ts.stats.max}</text>

              {/* hover / focus highlight */}
              {isActive && (
                <rect
                  x={PLOT_LEFT - 6}
                  y={boxTop - 10}
                  width={plotWidth + 12}
                  height={boxBottom - boxTop + 20}
                  rx={8}
                  fill="none"
                  className="stroke-rose-400"
                  strokeWidth={1.5}
                  pointerEvents="none"
                />
              )}

              {/* hit area: keyboard + pointer target, no floating tooltip — updates shared status line only */}
              <rect
                id={rowId}
                x={0}
                y={y0}
                width={VB_W}
                height={ROW_H}
                fill="transparent"
                tabIndex={0}
                role="button"
                aria-label={`${ts.tier} tier distribution. Median ${ts.stats.median} days, range ${ts.stats.min} to ${ts.stats.max} days, ${ts.medianPctOfTarget}% of the ${ts.target}-day target (${tone.label.toLowerCase()}). Press for outlier detail.`}
                onMouseEnter={() => setHoveredTier(ts.tier)}
                onMouseLeave={() => setHoveredTier((cur) => (cur === ts.tier ? null : cur))}
                onFocus={() => setHoveredTier(ts.tier)}
                onBlur={() => setHoveredTier((cur) => (cur === ts.tier ? null : cur))}
                className="cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2"
              />
            </g>
          );
        })}
          </svg>
        </div>

        {/* scroll-position-aware fade hints — this chart is the page's one local horizontal
            scroll container, used only below the width where the SVG's text would otherwise
            render unreadably small. */}
        {scrollState.canLeft && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-zinc-900 to-transparent"
          />
        )}
        {scrollState.canRight && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-zinc-900 to-transparent"
          />
        )}
      </div>

      <p aria-live="polite" className="mt-3 min-h-[2.5rem] rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2 text-[12.5px] leading-snug text-zinc-400">
        {statusMessage}
      </p>
    </div>
  );
}
