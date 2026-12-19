"use client";

import { ChartLine } from "lucide-react";
import type { KeyboardEvent, MouseEvent } from "react";
import { useMemo, useRef, useState } from "react";
import { type CapacityPool, buildSeries, committedSpend, formatPct, formatUSD, utilizedSpend, utilizedUnits } from "./data";
import { ACCENT_LINE_HEX, FOCUS, NUM, TEXT_AUX, TEXT_PRIMARY, TEXT_SECONDARY, cx } from "./tokens";
import { CardHead, ToggleGroup, r2 } from "./ui";

const VB_W = 960;
const VB_H = 280;
const PAD = { top: 18, right: 10, bottom: 10, left: 10 };
const Y_DOMAIN_MAX = 112;

type Period = 7 | 30 | 90;
const PERIOD_OPTIONS: { id: Period; label: string }[] = [
  { id: 7, label: "7D" },
  { id: 30, label: "30D" },
  { id: 90, label: "90D" },
];

/**
 * INDEPENDENCE NOTE: `period` and `hoverIndex` are local state, set only from gestures inside
 * this component (the period toggle, mouse move, and arrow keys over the chart itself). The
 * rail's onSelect only ever changes `pool` — it never reads or resets this component's period
 * or hover position, and this component never writes back to the rail or to the detail pane.
 */
export default function UtilizationChart({ pool }: { pool: CapacityPool }) {
  const [period, setPeriod] = useState<Period>(30);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const series = useMemo(() => buildSeries(pool), [pool]);
  const slice = useMemo(() => series.slice(series.length - period), [series, period]);

  const activeIndex = hoverIndex !== null ? Math.min(hoverIndex, slice.length - 1) : slice.length - 1;
  const activeValue = slice[activeIndex];
  const dayLabel = period - (slice.length - 1 - activeIndex);

  const peak = useMemo(() => Math.max(...slice), [slice]);
  const avg = useMemo(() => Math.round((slice.reduce((s, v) => s + v, 0) / slice.length) * 10) / 10, [slice]);
  const overageDays = useMemo(() => slice.filter((v) => v > 100).length, [slice]);

  const plotW = VB_W - PAD.left - PAD.right;
  const plotH = VB_H - PAD.top - PAD.bottom;
  const xAt = (i: number) => r2(PAD.left + (slice.length === 1 ? 0 : (i / (slice.length - 1)) * plotW));
  const yAt = (v: number) => r2(PAD.top + plotH - (Math.min(v, Y_DOMAIN_MAX) / Y_DOMAIN_MAX) * plotH);
  const baselineY = yAt(100);

  const linePath = slice.map((v, i) => `${i === 0 ? "M" : "L"}${xAt(i)},${yAt(v)}`).join(" ");
  const areaPath = `${linePath} L${xAt(slice.length - 1)},${r2(VB_H - PAD.bottom)} L${xAt(0)},${r2(VB_H - PAD.bottom)} Z`;

  function indexFromClientX(clientX: number): number | null {
    const el = svgRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
    return Math.round(ratio * (slice.length - 1));
  }

  function handleMouseMove(e: MouseEvent<HTMLDivElement>) {
    const idx = indexFromClientX(e.clientX);
    if (idx !== null) setHoverIndex(idx);
  }

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setHoverIndex((cur) => Math.max(0, (cur ?? slice.length - 1) - 1));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setHoverIndex((cur) => Math.min(slice.length - 1, (cur ?? slice.length - 1) + 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setHoverIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setHoverIndex(slice.length - 1);
    }
  }

  const headline = pool.utilizationPct;
  const headlineSpendUsed = utilizedSpend(pool);
  const headlineSpendCommitted = committedSpend(pool);
  const headlineUnitsUsed = utilizedUnits(pool);

  return (
    <div className="flex h-full flex-col p-4 sm:p-5">
      <CardHead
        title={`${pool.name} utilization`}
        Icon={ChartLine}
        hint={`${pool.region} · ${pool.resourceType} · ${pool.term} commitment`}
        action={<ToggleGroup options={PERIOD_OPTIONS} value={period} onChange={setPeriod} ariaLabel="Chart time range" />}
      />

      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-4">
        <div>
          <p className={cx("text-[11px] font-semibold uppercase tracking-[0.06em]", TEXT_AUX)}>Current utilization</p>
          <p className={cx("mt-1 text-[32px] font-bold leading-none", NUM, TEXT_PRIMARY)}>{formatPct(headline, 1)}</p>
        </div>
        <div className="flex gap-5 text-right">
          <div>
            <p className={cx("text-[11px] font-semibold", TEXT_AUX)}>Committed/mo</p>
            <p className={cx("mt-1 text-sm font-semibold", NUM, TEXT_SECONDARY)}>{formatUSD(headlineSpendCommitted)}</p>
          </div>
          <div>
            <p className={cx("text-[11px] font-semibold", TEXT_AUX)}>Used/mo</p>
            <p className={cx("mt-1 text-sm font-semibold", NUM, TEXT_SECONDARY)}>{formatUSD(headlineSpendUsed)}</p>
          </div>
          <div>
            <p className={cx("text-[11px] font-semibold", TEXT_AUX)}>Units used</p>
            <p className={cx("mt-1 text-sm font-semibold", NUM, TEXT_SECONDARY)}>
              {headlineUnitsUsed} / {pool.committedUnits}
            </p>
          </div>
        </div>
      </div>

      <div className="relative mt-4 flex-1">
        <div
          tabIndex={0}
          role="slider"
          aria-label={`${pool.name} utilization over ${period} days. Use left and right arrow keys, or hover, to inspect a day.`}
          aria-valuemin={0}
          aria-valuemax={slice.length - 1}
          aria-valuenow={activeIndex}
          aria-valuetext={`Day ${dayLabel} of ${period}, ${formatPct(activeValue, 1)} utilization`}
          aria-orientation="horizontal"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverIndex(null)}
          onKeyDown={handleKeyDown}
          className={cx("h-full rounded-xl", FOCUS)}
        >
          <svg ref={svgRef} viewBox={`0 0 ${VB_W} ${VB_H}`} preserveAspectRatio="none" role="presentation" className="block h-full w-full min-h-[200px]">
            <line x1={PAD.left} x2={VB_W - PAD.right} y1={baselineY} y2={baselineY} stroke="#d4d4d8" strokeWidth={1} strokeDasharray="4,4" />
            <path d={areaPath} fill="#0284c7" fillOpacity={0.08} stroke="none" />
            <path d={linePath} fill="none" stroke={ACCENT_LINE_HEX} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
            <line x1={xAt(activeIndex)} x2={xAt(activeIndex)} y1={PAD.top} y2={VB_H - PAD.bottom} stroke="#0369a1" strokeWidth={1} strokeDasharray="2,3" />
            <circle cx={xAt(activeIndex)} cy={yAt(activeValue)} r={3.5} fill="#0369a1" />
          </svg>
        </div>
        <span className="pointer-events-none absolute right-2 top-1.5 rounded-full border border-zinc-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-zinc-500">
          commitment baseline
        </span>
      </div>

      <div aria-live="polite" className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2">
        <p className={cx("text-xs font-semibold", NUM, TEXT_SECONDARY)}>
          Day {dayLabel} of {period} · {formatPct(activeValue, 1)} utilization
          {activeValue > 100 ? <span className="text-rose-700"> · above commitment</span> : null}
        </p>
        <p className={cx("text-[11px] font-semibold", NUM, TEXT_AUX)}>
          Peak {formatPct(peak, 1)} · Avg {formatPct(avg, 1)} · {overageDays} overage day{overageDays === 1 ? "" : "s"}
        </p>
      </div>
    </div>
  );
}
