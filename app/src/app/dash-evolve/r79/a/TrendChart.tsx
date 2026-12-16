"use client";

import { useState } from "react";
import { TREND_DATA, TREND_PERIODS, trendSummary, type TrendPeriodId } from "./data";
import { BORDER, NUM, TEXT_AUX, TEXT_PRIMARY, r2, cx } from "./tokens";
import { Card, CardHead, Segmented } from "./ui";

const VB_W = 560;
const VB_H = 150;
const PAD_L = 28;
const PAD_R = 8;
const PLOT_TOP = 10;
const PLOT_H = 96;

export default function TrendChart() {
  const [period, setPeriod] = useState<TrendPeriodId>("7d");
  const [active, setActive] = useState<number | null>(null);
  const points = TREND_DATA[period];
  const summary = trendSummary(period);
  const n = points.length;
  const maxVal = Math.max(1, ...points.map((p) => Math.max(p.critical, p.major)));
  const plotW = VB_W - PAD_L - PAD_R;

  const xAt = (i: number) => r2(PAD_L + (n === 1 ? 0 : (i / (n - 1)) * plotW));
  const yAt = (v: number) => r2(PLOT_TOP + PLOT_H - (v / maxVal) * PLOT_H);

  const criticalPts = points.map((p, i) => [xAt(i), yAt(p.critical)] as const);
  const majorPts = points.map((p, i) => [xAt(i), yAt(p.major)] as const);
  const criticalPath = criticalPts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`).join(" ");
  const majorPath = majorPts.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x},${y}`).join(" ");

  const gridVals = Array.from(new Set([0, Math.round(maxVal / 2), maxVal]));
  const activePoint = active !== null ? points[active] : null;
  const activePct = active !== null ? (xAt(active) / VB_W) * 100 : null;
  const tooltipAlign: "left" | "center" | "right" = activePct === null ? "center" : activePct < 18 ? "left" : activePct > 82 ? "right" : "center";

  return (
    <Card>
      <CardHead
        title="Incident trend"
        hint="Daily critical and major incident counts."
        action={<Segmented options={TREND_PERIODS} value={period} onChange={setPeriod} ariaLabel="Trend period" />}
      />

      <p className={cx("mt-3 text-sm font-semibold leading-snug", TEXT_PRIMARY, NUM)}>
        {summary.criticalTotal} critical · {summary.majorTotal} major this period · avg MTTR {summary.avgMttrLabel}
      </p>

      <div className="relative mt-3">
        {/* A fixed-aspect-ratio box (matching the viewBox exactly) instead of a fixed
            pixel height: this keeps scaleX === scaleY at every container width, so
            axis text and strokes never get squeezed/letterboxed on narrow (390px)
            screens the way a width:100%+fixed-height SVG would. */}
        <div style={{ aspectRatio: `${VB_W} / ${VB_H - 18}` }} className="w-full">
          <svg
            viewBox={`0 0 ${VB_W} ${VB_H - 18}`}
            width="100%"
            height="100%"
            preserveAspectRatio="none"
            role="img"
            aria-label={`Incident trend over the last ${period === "7d" ? "7" : "14"} days`}
            className="block"
          >
          {gridVals.map((v) => (
            <line key={v} x1={PAD_L} x2={VB_W - PAD_R} y1={yAt(v)} y2={yAt(v)} stroke="currentColor" strokeWidth={1} className="text-white/[0.07]" />
          ))}

          {/* Major series: dashed stroke + diamond markers — differentiated from the
              critical series by line style and marker shape, not color alone. */}
          <path d={majorPath} fill="none" stroke="currentColor" strokeWidth={1.75} strokeDasharray="4 3" className="text-orange-400" />
          {majorPts.map(([x, y], i) => (
            <rect key={i} x={x - 2.5} y={y - 2.5} width={5} height={5} transform={`rotate(45 ${x} ${y})`} className="fill-orange-400" />
          ))}

          {/* Critical series: solid stroke + circle markers. */}
          <path d={criticalPath} fill="none" stroke="currentColor" strokeWidth={2} className="text-rose-400" />
          {criticalPts.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={2.75} className="fill-rose-400" />
          ))}

          {active !== null ? (
            <>
              <line x1={xAt(active)} x2={xAt(active)} y1={PLOT_TOP - 4} y2={PLOT_TOP + PLOT_H + 4} stroke="currentColor" strokeWidth={1} className="text-amber-400/70" />
              <circle cx={criticalPts[active][0]} cy={criticalPts[active][1]} r={5} fill="none" strokeWidth={2} className="stroke-amber-400" />
              <circle cx={majorPts[active][0]} cy={majorPts[active][1]} r={5} fill="none" strokeWidth={2} className="stroke-amber-400" />
            </>
          ) : null}
          </svg>
        </div>

        {/* Y-axis value labels as real HTML text, not SVG <text> — an SVG scales its
            viewBox-unit font-size with container width, so one fontSize value would
            read fine at desktop and go illegibly tiny (or oversized) at 390px mobile.
            HTML text overlaid at the same percentage position stays a fixed, real
            pixel size at every width. */}
        {gridVals.map((v) => (
          <span
            key={v}
            aria-hidden="true"
            style={{ top: `${(yAt(v) / (VB_H - 18)) * 100}%` }}
            className={cx("pointer-events-none absolute left-0 z-[1] -translate-y-1/2 text-[10px] font-normal leading-none tabular-nums", TEXT_AUX)}
          >
            {v}
          </span>
        ))}

        {/* Keyboard-accessible, per-day hit targets. Real focusable HTML buttons laid
            over the chart (not focusable SVG nodes), so the standard focus-visible
            token applies with no SVG-focus trap. */}
        <div className="absolute inset-0 flex">
          {points.map((p, i) => (
            <button
              key={p.dayLabel}
              type="button"
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive((cur) => (cur === i ? null : cur))}
              onFocus={() => setActive(i)}
              onBlur={() => setActive((cur) => (cur === i ? null : cur))}
              aria-label={`${p.dayLabel}: ${p.critical} critical, ${p.major} major incidents`}
              className="h-full flex-1 outline-amber-400 outline-offset-[-2px] focus-visible:outline focus-visible:outline-2"
            />
          ))}
        </div>

        {activePoint && activePct !== null ? (
          <div
            role="status"
            style={{ left: tooltipAlign === "center" ? `${activePct}%` : undefined, transform: tooltipAlign === "center" ? "translateX(-50%)" : undefined }}
            className={cx(
              "pointer-events-none absolute -top-1 z-10 w-max max-w-[160px] rounded-lg border px-2.5 py-1.5 text-[11px] leading-snug shadow-lg shadow-black/40",
              BORDER,
              "bg-zinc-800",
              TEXT_PRIMARY,
              tooltipAlign === "left" && "left-0",
              tooltipAlign === "right" && "right-0",
            )}
          >
            <p className="font-medium">{activePoint.dayLabel}</p>
            <p className={cx(NUM, "mt-0.5 text-rose-300")}>{activePoint.critical} critical</p>
            <p className={cx(NUM, "text-orange-300")}>{activePoint.major} major</p>
          </div>
        ) : null}
      </div>

      <div className="mt-1.5 flex justify-between px-0">
        {points.map((p, i) => (
          <span key={p.dayLabel} className={cx("text-center text-[10px] font-normal", TEXT_AUX, n > 10 && i % 2 !== 0 && "hidden sm:block")} style={{ width: `${100 / n}%` }}>
            {p.dayLabel.replace("Dec ", "")}
          </span>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-4 text-[11px] font-normal">
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-3 rounded-full bg-rose-400" aria-hidden="true" />
          <span className={TEXT_AUX}>Critical</span>
        </span>
        <span className="flex items-center gap-1.5">
          <svg width="14" height="2" viewBox="0 0 14 2" aria-hidden="true" className="shrink-0 text-orange-400">
            <line x1={0} y1={1} x2={14} y2={1} stroke="currentColor" strokeWidth={2} strokeDasharray="4 3" />
          </svg>
          <span className={TEXT_AUX}>Major (dashed)</span>
        </span>
      </div>
    </Card>
  );
}
