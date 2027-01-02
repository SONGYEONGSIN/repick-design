"use client";

import { useState } from "react";
import { COMPLETED_TREND_7D, scheduledMinutes, TECHNICIANS, utilizationPct } from "./data";
import { BORDER, NUM, TEXT_AUX, TEXT_PRIMARY, TRANSITION, cx } from "./tokens";
import { Card, CardHead, Sparkline } from "./ui";

const ROWS = TECHNICIANS.map((t) => ({ tech: t, pct: utilizationPct(t), scheduled: scheduledMinutes(t), shift: t.shiftEndMin - t.shiftStartMin }));

/**
 * Utilization bar chart — fully self-contained. `activeIndex` lives only in
 * this component; it never reads or writes `pinnedJobId` or `hoveredTechId`
 * from the page shell, even though it's showing the same six technicians.
 * Every bar's percentage is always-visible text, never hover-gated — the
 * hover/focus crosshair only adds the minute-level breakdown on top.
 */
export default function UtilizationChart() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <Card className="h-full">
      <CardHead title="Utilization today" hint="Scheduled minutes against each technician's shift · hover or tab through a bar for the breakdown" />

      <div className="mt-5 flex flex-col gap-3.5">
        {ROWS.map((row, i) => {
          const barPct = Math.max(row.pct, 3); // row.pct is already 0–100 against the full shift; floor it only so a near-zero bar stays visible
          const isActive = activeIndex === i;
          return (
            <button
              key={row.tech.id}
              type="button"
              onMouseEnter={() => setActiveIndex(i)}
              onMouseLeave={() => setActiveIndex(null)}
              onFocus={() => setActiveIndex(i)}
              onBlur={() => setActiveIndex(null)}
              className={cx(
                "group flex w-full items-center gap-2.5 rounded-lg px-1 py-1 text-left",
                TRANSITION,
                "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400",
              )}
            >
              <span className={cx("w-16 shrink-0 truncate text-xs font-medium", TEXT_PRIMARY)}>{row.tech.name.split(" ")[0]}</span>
              <span className="relative h-2.5 min-w-0 flex-1 overflow-visible rounded-full bg-white/10">
                <span
                  className={cx("absolute inset-y-0 left-0 rounded-full", isActive ? "bg-violet-400" : "bg-violet-500/80", "transition-[width] duration-200 ease-out motion-reduce:transition-none")}
                  style={{ width: `${barPct}%` }}
                />
                {isActive ? (
                  <>
                    <span aria-hidden="true" className="absolute inset-y-[-3px] w-px bg-violet-200/80" style={{ left: `${barPct}%` }} />
                    <span
                      role="status"
                      className="pointer-events-none absolute -top-1.5 z-20 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg border border-white/10 bg-zinc-800 px-2.5 py-1.5 text-[11px] font-normal shadow-xl shadow-black/40"
                      style={{ left: `${Math.min(Math.max(barPct, 14), 86)}%` }}
                    >
                      <span className={cx("block font-semibold", TEXT_PRIMARY)}>{row.tech.name}</span>
                      <span className={TEXT_AUX}>
                        <span className={NUM}>{row.scheduled}</span>m of <span className={NUM}>{row.shift}</span>m shift
                      </span>
                    </span>
                  </>
                ) : null}
              </span>
              <span className={cx(NUM, "w-9 shrink-0 text-right text-xs font-semibold", TEXT_PRIMARY)}>{row.pct}%</span>
            </button>
          );
        })}
      </div>

      <div className={cx("mt-5 flex items-center justify-between gap-3 border-t pt-4", BORDER)}>
        <div className="min-w-0">
          <p className={cx("text-xs font-medium", TEXT_PRIMARY)}>Completed jobs, last 7 days</p>
          <p className={cx(NUM, "mt-0.5 text-lg font-semibold", TEXT_PRIMARY)}>{COMPLETED_TREND_7D[COMPLETED_TREND_7D.length - 1]}</p>
        </div>
        <Sparkline values={COMPLETED_TREND_7D} className="shrink-0" />
      </div>
    </Card>
  );
}
