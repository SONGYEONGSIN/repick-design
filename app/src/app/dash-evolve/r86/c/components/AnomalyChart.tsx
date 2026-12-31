"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { Anomaly, PayoutDay, RangeDays } from "../lib/data";
import { formatCompactSignedCurrency, formatCurrency } from "../lib/data";
import { FOCUS_INSET, TEXT_AUX, TRANSITION_TRANSFORM, cx, r2 } from "../lib/tokens";

// Fixed, real-pixel paddings and font sizes — NOT viewBox units that get uniformly scaled. The
// svg's own width/height are set to the container's measured pixel size (see useResizeWidth
// below), so one viewBox unit always equals one real CSS pixel and text never shrinks into
// illegibility on a narrow viewport the way it would under a fixed viewBox + `width: 100%`.
const PAD_L = 56;
const PAD_R = 16;
const PAD_T = 24;
const PAD_B = 32;
const DEFAULT_WIDTH = 900;

function chartHeight(width: number): number {
  return Math.round(Math.max(220, Math.min(360, width * 0.4)));
}

function axisLabel(cents: number): string {
  return `$${r2(cents / 100_000).toFixed(1)}k`;
}

function useMeasuredWidth(fallback: number) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(fallback);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setWidth(Math.round(el.clientWidth || fallback));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [fallback]);

  return { ref, width };
}

export function AnomalyChart({
  days,
  anomalies,
  rangeDays,
  pinnedAnomalyId,
  onPinAnomaly,
}: {
  days: PayoutDay[];
  anomalies: Anomaly[];
  rangeDays: RangeDays;
  pinnedAnomalyId: string | null;
  onPinAnomaly: (id: string) => void;
}) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const gradientId = useId();
  const { ref: containerRef, width: W } = useMeasuredWidth(DEFAULT_WIDTH);
  const H = chartHeight(W);

  const { xScale, yScale, actualPath, expectedPath, gridValues, xTicks } = useMemo(() => {
    const n = days.length;
    const values = days.flatMap((d) => [d.actualCents, d.expectedCents]);
    const rawMax = Math.max(...values);
    const rawMin = Math.min(...values);
    const pad = (rawMax - rawMin) * 0.12 || rawMax * 0.1;
    const vMax = rawMax + pad;
    const vMin = Math.max(0, rawMin - pad);

    const xS = (i: number) => r2(PAD_L + (n === 1 ? 0 : (i / (n - 1)) * (W - PAD_L - PAD_R)));
    const yS = (v: number) => r2(H - PAD_B - ((v - vMin) / (vMax - vMin || 1)) * (H - PAD_T - PAD_B));

    const aPath = days.map((d, i) => `${i === 0 ? "M" : "L"}${xS(i)},${yS(d.actualCents)}`).join(" ");
    const ePath = days.map((d, i) => `${i === 0 ? "M" : "L"}${xS(i)},${yS(d.expectedCents)}`).join(" ");

    const gv = [0, 0.25, 0.5, 0.75, 1].map((t) => r2(vMin + (vMax - vMin) * t));

    const step = n <= 30 ? 5 : n <= 60 ? 10 : 15;
    const ticks = days.filter((_, i) => i === 0 || i === n - 1 || i % step === 0);

    return { xScale: xS, yScale: yS, actualPath: aPath, expectedPath: ePath, gridValues: gv, xTicks: ticks };
  }, [days, W, H]);

  const hovered = hoveredIndex !== null ? days[hoveredIndex] : null;

  // Tooltip box clamped inside the plot area so it can never clip off the svg at either edge.
  const tooltipW = Math.min(176, Math.max(120, W - PAD_L - PAD_R));
  const tooltipH = hovered?.anomalyId ? 72 : 52;
  const tooltipX = hovered ? Math.min(Math.max(xScale(hoveredIndex as number) - tooltipW / 2, PAD_L), W - PAD_R - tooltipW) : 0;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-normal">
        <span className={cx("flex items-center gap-1.5", TEXT_AUX)}>
          <svg width={16} height={6} aria-hidden="true">
            <line x1={0} y1={3} x2={16} y2={3} stroke="#e4e4e7" strokeWidth={2} />
          </svg>
          Actual total
        </span>
        <span className={cx("flex items-center gap-1.5", TEXT_AUX)}>
          <svg width={16} height={6} aria-hidden="true">
            <line x1={0} y1={3} x2={16} y2={3} stroke="#71717a" strokeWidth={2} strokeDasharray="3 3" />
          </svg>
          Expected total
        </span>
        <span className={cx("flex items-center gap-1.5", TEXT_AUX)}>
          <svg width={12} height={12} aria-hidden="true">
            <polygon points="6,1 11,10 1,10" fill="#fb7185" />
          </svg>
          Overpaid vs. expected
        </span>
        <span className={cx("flex items-center gap-1.5", TEXT_AUX)}>
          <svg width={12} height={12} aria-hidden="true">
            <polygon points="1,2 11,2 6,11" fill="#fb7185" />
          </svg>
          Underpaid vs. expected
        </span>
      </div>

      <div ref={containerRef} className="mt-3 w-full">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width={W}
          height={H}
          role="img"
          aria-label={`Daily seller payout totals for the last ${rangeDays} days, actual versus expected, with ${anomalies.length} flagged anomal${anomalies.length === 1 ? "y" : "ies"} marked and annotated with their dollar delta from expected.`}
          className="block max-w-full overflow-visible"
        >
          <defs>
            <linearGradient id={`${gradientId}-fill`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fafafa" stopOpacity={0.08} />
              <stop offset="100%" stopColor="#fafafa" stopOpacity={0} />
            </linearGradient>
          </defs>

          {gridValues.map((v) => {
            const y = yScale(v);
            return (
              <g key={v}>
                <line x1={PAD_L} y1={y} x2={W - PAD_R} y2={y} stroke="#ffffff0f" strokeWidth={1} />
                <text x={PAD_L - 8} y={y + 3} textAnchor="end" fontSize={10} fill="#a1a1aa">
                  {axisLabel(v)}
                </text>
              </g>
            );
          })}

          <path d={`${actualPath} L${xScale(days.length - 1)},${H - PAD_B} L${xScale(0)},${H - PAD_B} Z`} fill={`url(#${gradientId}-fill)`} stroke="none" />

          <path d={expectedPath} fill="none" stroke="#71717a" strokeWidth={1.75} strokeDasharray="4 4" strokeLinecap="round" strokeLinejoin="round" />
          <path d={actualPath} fill="none" stroke="#e4e4e7" strokeWidth={2.25} strokeLinecap="round" strokeLinejoin="round" />

          {xTicks.map((d) => (
            <text key={d.dayIndex} x={xScale(days.indexOf(d))} y={H - 8} textAnchor="middle" fontSize={10} fill="#a1a1aa">
              {d.dateLabel}
            </text>
          ))}

          {anomalies.map((a, order) => {
            const i = days.findIndex((d) => d.dayIndex === a.dayIndex);
            if (i === -1) return null;
            const cx_ = xScale(i);
            const cy = yScale(days[i].actualCents);
            const isPinned = a.id === pinnedAnomalyId;
            const labelAbove = order % 2 === 0;
            const labelY = labelAbove ? Math.max(PAD_T + 12, cy - 22) : Math.min(H - PAD_B - 4, cy + 28);
            const anchor = cx_ < W * 0.15 ? "start" : cx_ > W * 0.85 ? "end" : "middle";

            return (
              <g key={a.id}>
                {isPinned && <circle cx={cx_} cy={cy} r={11} fill="none" stroke="#fb7185" strokeWidth={1.5} opacity={0.65} />}
                {a.direction === "over" ? (
                  <polygon points={`${cx_},${cy - 9} ${cx_ + 5.5},${cy - 1} ${cx_ - 5.5},${cy - 1}`} fill="#fb7185" />
                ) : (
                  <polygon points={`${cx_ - 5.5},${cy + 1} ${cx_ + 5.5},${cy + 1} ${cx_},${cy + 9}`} fill="#fb7185" />
                )}
                <circle cx={cx_} cy={cy} r={2.5} fill="#fb7185" />
                <text x={cx_} y={labelY} textAnchor={anchor} fontSize={11} fontWeight={600} fill="#fda4af">
                  {formatCompactSignedCurrency(a.deltaCents)}
                </text>
              </g>
            );
          })}

          {hovered && (
            <>
              <line x1={xScale(hoveredIndex as number)} x2={xScale(hoveredIndex as number)} y1={PAD_T} y2={H - PAD_B} stroke="#ffffff" strokeOpacity={0.18} strokeWidth={1} />
              <circle cx={xScale(hoveredIndex as number)} cy={yScale(hovered.actualCents)} r={3.5} fill="#fafafa" />
              <foreignObject x={tooltipX} y={PAD_T + 2} width={tooltipW} height={tooltipH} className="pointer-events-none overflow-visible">
                <div className="rounded-lg border border-white/10 bg-zinc-950/95 px-2.5 py-2 text-[11px] leading-snug shadow-lg shadow-black/40">
                  <p className="font-semibold text-zinc-50">{hovered.dateLabel}</p>
                  <p className="font-normal text-zinc-400">
                    Actual <span className="font-medium text-zinc-200">{formatCurrency(hovered.actualCents, 0)}</span>
                  </p>
                  <p className="font-normal text-zinc-400">
                    Expected <span className="font-medium text-zinc-200">{formatCurrency(hovered.expectedCents, 0)}</span>
                  </p>
                  {hovered.anomalyId && (
                    <p className="font-medium text-rose-300">Flagged · {formatCompactSignedCurrency(hovered.deltaCents)} vs. expected</p>
                  )}
                </div>
              </foreignObject>
            </>
          )}

          {days.map((d, i) => {
            const colWidth = (W - PAD_L - PAD_R) / Math.max(1, days.length - 1 || 1);
            return (
              <foreignObject key={d.dayIndex} x={xScale(i) - colWidth / 2} y={PAD_T} width={Math.max(colWidth, 2)} height={Math.max(H - PAD_T - PAD_B, 2)}>
                <button
                  type="button"
                  onMouseEnter={() => setHoveredIndex(i)}
                  onFocus={() => setHoveredIndex(i)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  onBlur={() => setHoveredIndex(null)}
                  onClick={() => {
                    if (d.anomalyId) onPinAnomaly(d.anomalyId);
                  }}
                  aria-label={
                    d.anomalyId
                      ? `${d.dateLabel}: ${formatCurrency(d.actualCents, 0)} actual, flagged ${formatCompactSignedCurrency(d.deltaCents)} vs. expected. Activate to inspect this case.`
                      : `${d.dateLabel}: ${formatCurrency(d.actualCents, 0)} actual, ${formatCurrency(d.expectedCents, 0)} expected.`
                  }
                  className={cx("h-full w-full", d.anomalyId ? "cursor-pointer" : "cursor-default", FOCUS_INSET, TRANSITION_TRANSFORM)}
                />
              </foreignObject>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
