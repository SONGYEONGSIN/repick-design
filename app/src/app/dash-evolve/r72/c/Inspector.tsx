"use client";

import { ArrowUpRight, CalendarClock, Pin, Users } from "lucide-react";
import { type CapacityPool, STATUS_LABEL, committedSpend, formatPct, formatUSD, poolStatus, utilizedUnits } from "./data";
import { FOCUS, NUM, STATUS_ACTIVE_TEXT, STATUS_IDLE_TEXT, STATUS_RISK_TEXT, TEXT_AUX, TEXT_PRIMARY, TRANSITION, cx } from "./tokens";
import { CardHead } from "./ui";

const STATUS_TEXT = { active: STATUS_ACTIVE_TEXT, at_risk: STATUS_RISK_TEXT, idle: STATUS_IDLE_TEXT };

/**
 * INDEPENDENCE NOTE: this inspector renders `pinnedPool`, which only changes when a pin button
 * in the rail is clicked explicitly — never on rail hover, and never when `selectedId` (the
 * chart's pool) changes. The two ids start on different pools on first load specifically so this
 * pane does not read as a mirror of the chart's current selection.
 */
export default function Inspector({ pool, onViewInChart }: { pool: CapacityPool; onViewInChart: () => void }) {
  const status = poolStatus(pool);
  return (
    <div className="border-b border-zinc-200 p-4 sm:p-5">
      <CardHead title="Pinned Pool" Icon={Pin} hint="Updates only when a pool is pinned from the list — not on selection." />
      <div className="mt-3 rounded-xl border border-zinc-200 bg-zinc-50 p-3.5">
        <div className="flex items-start justify-between gap-2">
          <p className={cx("text-sm font-semibold", TEXT_PRIMARY)}>{pool.name}</p>
          <span className={cx("shrink-0 text-[11px] font-semibold", STATUS_TEXT[status])}>{STATUS_LABEL[status]}</span>
        </div>
        <dl className="mt-3 space-y-2">
          <div className="flex items-center justify-between gap-3">
            <dt className={cx("text-[11px] font-medium", TEXT_AUX)}>Region · resource</dt>
            <dd className={cx("text-[11px] font-semibold", TEXT_PRIMARY)}>
              {pool.region} · {pool.resourceType}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className={cx("text-[11px] font-medium", TEXT_AUX)}>Utilization</dt>
            <dd className={cx("text-[11px] font-semibold", NUM, TEXT_PRIMARY)}>
              {formatPct(pool.utilizationPct, 1)} · {utilizedUnits(pool)}/{pool.committedUnits} units
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className={cx("text-[11px] font-medium", TEXT_AUX)}>Committed spend</dt>
            <dd className={cx("text-[11px] font-semibold", NUM, TEXT_PRIMARY)}>{formatUSD(committedSpend(pool))}/mo</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className={cx("flex items-center gap-1 text-[11px] font-medium", TEXT_AUX)}>
              <Users size={11} aria-hidden="true" />
              Owner
            </dt>
            <dd className={cx("text-[11px] font-semibold", TEXT_PRIMARY)}>{pool.ownerTeam}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className={cx("flex items-center gap-1 text-[11px] font-medium", TEXT_AUX)}>
              <CalendarClock size={11} aria-hidden="true" />
              Renews
            </dt>
            <dd className={cx("text-[11px] font-semibold", TEXT_PRIMARY)}>
              {pool.renewalDate} · {pool.term}
            </dd>
          </div>
        </dl>
        <button
          type="button"
          onClick={onViewInChart}
          className={cx("mt-3 inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-sky-700", TRANSITION, FOCUS, "hover:bg-sky-50")}
        >
          View in chart
          <ArrowUpRight size={12} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
