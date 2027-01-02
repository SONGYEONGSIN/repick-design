"use client";

import { useId, useState } from "react";
import type { DayAggregate } from "../lib/data";
import { formatMoneyCents, formatShortDate } from "../lib/data";
import { FOCUS_INSET, NUM, TEXT_AUX, TEXT_PRIMARY, cx, r2 } from "../lib/tokens";

const CHART_W = 560;
const PLOT_H = 150;
const SCALE_MAX_CENTS = 500000; // fixed headroom above the observed max day total ($4,796.20)

/**
 * Hand-written SVG stacked bar chart — settled / pending / disputed net payout per day over the
 * 14-day window. Stack order (settled bottom, pending middle, disputed top) and fill pattern
 * (solid / diagonal hatch / dotted) both encode the series independent of hue, so color is never
 * the only signal. Day labels are rendered as real HTML text BELOW the svg (not as SVG <text>,
 * whose font-size would shrink illegibly once this chart card gets narrow, e.g. beside the hero
 * at 1280px) so they stay a fixed, legible size at every width. A persistent legend + totals row
 * sits below the chart; the per-day exact breakdown is available via mouse hover OR keyboard
 * focus on the invisible day buttons overlaid on the plot, each carrying a full aria-label so the
 * value reaches screen-reader users even without the visual tooltip.
 */
export function PayoutChart({ days }: { days: DayAggregate[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const patternId = useId();
  const n = days.length;
  const slotW = r2(CHART_W / n);
  const barW = r2(slotW * 0.56);

  const totals = days.reduce(
    (acc, d) => ({ settled: acc.settled + d.settledCents, pending: acc.pending + d.pendingCents, disputed: acc.disputed + d.disputedCents }),
    { settled: 0, pending: 0, disputed: 0 },
  );

  function barHeight(cents: number): number {
    return r2(Math.max(0, Math.min(1, cents / SCALE_MAX_CENTS)) * PLOT_H);
  }

  const active = activeIndex != null ? days[activeIndex] : null;

  return (
    <div>
      <div className="relative">
        <svg viewBox={`0 0 ${CHART_W} ${PLOT_H}`} preserveAspectRatio="none" role="img" aria-label="Net payout by day, last 14 days, split into settled, pending review, and disputed amounts" className="h-[150px] w-full overflow-visible">
          <title>14-day settlement mix</title>
          <defs>
            <pattern id={`${patternId}-hatch`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="5" height="5" fill="#fbbf24" />
              <line x1="0" y1="0" x2="0" y2="5" stroke="#fde68a" strokeWidth="2.2" />
            </pattern>
            <pattern id={`${patternId}-dots`} width="5" height="5" patternUnits="userSpaceOnUse">
              <rect width="5" height="5" fill="#fb7185" />
              <circle cx="1.2" cy="1.2" r="1.1" fill="#fecdd3" />
            </pattern>
          </defs>

          {/* baseline */}
          <line x1="0" y1={PLOT_H} x2={CHART_W} y2={PLOT_H} stroke="#e4e4e7" strokeWidth="1" />

          {days.map((d, i) => {
            const x = r2(i * slotW + (slotW - barW) / 2);
            const hSettled = barHeight(d.settledCents);
            const hPending = barHeight(d.pendingCents);
            const hDisputed = barHeight(d.disputedCents);
            const yS = r2(PLOT_H - hSettled);
            const yP = r2(yS - hPending);
            const yD = r2(yP - hDisputed);
            const isActive = activeIndex === i;
            return (
              <g key={d.date} opacity={activeIndex == null || isActive ? 1 : 0.45} className="transition-opacity duration-150 motion-reduce:transition-none">
                {hSettled > 0 && <rect x={x} y={yS} width={barW} height={hSettled} fill="#10b981" rx="1.5" />}
                {hPending > 0 && <rect x={x} y={yP} width={barW} height={hPending} fill={`url(#${patternId}-hatch)`} rx="1.5" />}
                {hDisputed > 0 && <rect x={x} y={yD} width={barW} height={hDisputed} fill={`url(#${patternId}-dots)`} rx="1.5" />}
                {isActive && <line x1={r2(x + barW / 2)} y1={0} x2={r2(x + barW / 2)} y2={PLOT_H} stroke="#4f46e5" strokeWidth="1" strokeDasharray="2 2" />}
              </g>
            );
          })}
        </svg>

        {/* Invisible keyboard/mouse targets — one per day, each independently focusable and labeled. */}
        <div className="absolute inset-x-0 top-0 flex h-[150px] w-full">
          {days.map((d, i) => (
            <button
              key={d.date}
              type="button"
              onMouseEnter={() => setActiveIndex(i)}
              onMouseLeave={() => setActiveIndex((cur) => (cur === i ? null : cur))}
              onFocus={() => setActiveIndex(i)}
              onBlur={() => setActiveIndex((cur) => (cur === i ? null : cur))}
              aria-label={`${formatShortDate(d.date)}: settled ${formatMoneyCents(d.settledCents)}, pending review ${formatMoneyCents(d.pendingCents)}, disputed ${formatMoneyCents(d.disputedCents)}, day total ${formatMoneyCents(d.totalCents)}`}
              className={cx("h-full flex-1 rounded-sm", FOCUS_INSET)}
            />
          ))}
        </div>

        {active && (
          <div
            role="status"
            className="pointer-events-none absolute top-0 z-10 w-40 -translate-x-1/2 rounded-lg border border-zinc-200 bg-white p-2.5 text-xs shadow-lg"
            style={{ left: `${r2(((activeIndex! + 0.5) / n) * 100)}%` }}
          >
            <p className={cx("font-semibold", TEXT_PRIMARY)}>{formatShortDate(active.date)}</p>
            <dl className="mt-1.5 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-1.5 text-zinc-500">
                  <span aria-hidden="true" className="h-2 w-2 rounded-sm bg-emerald-500" /> Settled
                </dt>
                <dd className={cx("font-medium text-zinc-900", NUM)}>{formatMoneyCents(active.settledCents)}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-1.5 text-zinc-500">
                  <span aria-hidden="true" className="h-2 w-2 rounded-sm bg-amber-400" /> Pending
                </dt>
                <dd className={cx("font-medium text-zinc-900", NUM)}>{formatMoneyCents(active.pendingCents)}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-1.5 text-zinc-500">
                  <span aria-hidden="true" className="h-2 w-2 rounded-sm bg-rose-400" /> Disputed
                </dt>
                <dd className={cx("font-medium text-zinc-900", NUM)}>{formatMoneyCents(active.disputedCents)}</dd>
              </div>
            </dl>
          </div>
        )}

        {/* Day labels — plain HTML text, fixed real font size, decoupled from the svg's scale. */}
        <div aria-hidden="true" className="mt-1 flex">
          {days.map((d, i) => {
            const isActive = activeIndex === i;
            const showLabel = i % 2 === 0 || isActive;
            return (
              <span key={d.date} className={cx("flex-1 text-center text-[9px]", NUM, showLabel ? TEXT_AUX : "invisible", isActive && "font-medium text-indigo-700")}>
                {formatShortDate(d.date)}
              </span>
            );
          })}
        </div>
      </div>

      {/* Persistent totals — always visible, not gated behind hover. */}
      <div className="mt-3 grid grid-cols-3 gap-2 border-t border-zinc-100 pt-3">
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-500">
            <span aria-hidden="true" className="h-2 w-2 rounded-sm bg-emerald-500" /> Settled (14d)
          </p>
          <p className={cx("mt-1 text-sm font-semibold", NUM, TEXT_PRIMARY)}>{formatMoneyCents(totals.settled)}</p>
        </div>
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-500">
            <span aria-hidden="true" className="h-2 w-2 rounded-sm bg-amber-400" /> Pending (14d)
          </p>
          <p className={cx("mt-1 text-sm font-semibold", NUM, TEXT_PRIMARY)}>{formatMoneyCents(totals.pending)}</p>
        </div>
        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-medium text-zinc-500">
            <span aria-hidden="true" className="h-2 w-2 rounded-sm bg-rose-400" /> Disputed (14d)
          </p>
          <p className={cx("mt-1 text-sm font-semibold", NUM, TEXT_PRIMARY)}>{formatMoneyCents(totals.disputed)}</p>
        </div>
      </div>
      <p className={cx("mt-2 text-[11px] font-normal", TEXT_AUX)}>Hover or focus a day to see its exact settled / pending / disputed split.</p>
    </div>
  );
}
