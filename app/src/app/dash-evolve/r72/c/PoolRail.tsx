"use client";

import { ArrowDown, ArrowUp, Database, Pin } from "lucide-react";
import { useMemo, useState } from "react";
import {
  type CapacityPool,
  type PoolStatus,
  POOLS,
  buildSeries,
  committedSpend,
  formatUSD,
  poolStatus,
} from "./data";
import {
  BORDER,
  FOCUS,
  NUM,
  STATUS_ACTIVE_DOT,
  STATUS_ACTIVE_TEXT,
  STATUS_IDLE_DOT,
  STATUS_IDLE_TEXT,
  STATUS_RISK_DOT,
  STATUS_RISK_TEXT,
  SURFACE_INSET,
  TEXT_AUX,
  TEXT_ON_INSET,
  TEXT_PRIMARY,
  TRANSITION,
  cx,
} from "./tokens";
import { CardHead, r2 } from "./ui";

type SortKey = "name" | "utilization" | "spend";
type StatusFilter = "all" | PoolStatus;

const STATUS_DOT: Record<PoolStatus, string> = {
  active: STATUS_ACTIVE_DOT,
  at_risk: STATUS_RISK_DOT,
  idle: STATUS_IDLE_DOT,
};
const STATUS_TEXT: Record<PoolStatus, string> = {
  active: STATUS_ACTIVE_TEXT,
  at_risk: STATUS_RISK_TEXT,
  idle: STATUS_IDLE_TEXT,
};

function MiniTrend({ pool }: { pool: CapacityPool }) {
  const series = useMemo(() => buildSeries(pool).slice(-14), [pool]);
  const w = 56;
  const h = 20;
  const lo = Math.min(...series);
  const hi = Math.max(...series);
  const span = hi - lo || 1;
  const pts = series.map((v, i) => `${r2((i / (series.length - 1)) * w)},${r2(h - ((v - lo) / span) * h)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} aria-hidden="true" className="shrink-0">
      <polyline points={pts} fill="none" stroke="#0284c7" strokeWidth={1.4} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

const SORT_OPTIONS: { id: SortKey; label: string }[] = [
  { id: "name", label: "Name" },
  { id: "utilization", label: "Util" },
  { id: "spend", label: "Spend" },
];

const STATUS_OPTIONS: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "active", label: "Active" },
  { id: "at_risk", label: "At risk" },
  { id: "idle", label: "Idle" },
];

/**
 * INDEPENDENCE NOTE: sortKey / sortDir / statusFilter live only in this component. They do not
 * read selectedId or pinnedId, and nothing outside this file reads them. The rail is a
 * first-class, self-contained list — not a renderer for state owned elsewhere.
 */
export default function PoolRail({
  selectedId,
  pinnedId,
  onSelect,
  onPin,
}: {
  selectedId: string;
  pinnedId: string;
  onSelect: (id: string) => void;
  onPin: (id: string) => void;
}) {
  const [sortKey, setSortKey] = useState<SortKey>("utilization");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  const rows = useMemo(() => {
    const filtered = POOLS.filter((p) => statusFilter === "all" || poolStatus(p) === statusFilter);
    const sorted = [...filtered].sort((a, b) => {
      let diff = 0;
      if (sortKey === "name") diff = a.name.localeCompare(b.name);
      if (sortKey === "utilization") diff = a.utilizationPct - b.utilizationPct;
      if (sortKey === "spend") diff = committedSpend(a) - committedSpend(b);
      return sortDir === "asc" ? diff : -diff;
    });
    return sorted;
  }, [statusFilter, sortKey, sortDir]);

  const totalSpend = useMemo(() => POOLS.reduce((sum, p) => sum + committedSpend(p), 0), []);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-zinc-200 p-4 sm:p-5">
        <CardHead title="Capacity Pools" Icon={Database} hint="Reserved compute pools under commitment." />
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className={cx("text-[11px] font-semibold uppercase tracking-[0.06em]", TEXT_AUX)}>Sort</span>
          <div role="group" aria-label="Sort pools" className={cx("inline-flex items-center gap-0.5 rounded-lg border p-0.5", BORDER, SURFACE_INSET)}>
            {SORT_OPTIONS.map((opt) => {
              const active = opt.id === sortKey;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleSort(opt.id)}
                  className={cx(
                    "inline-flex h-7 items-center gap-0.5 rounded-md px-2 text-[11px]",
                    TRANSITION,
                    FOCUS,
                    active ? "bg-white font-semibold text-sky-700 shadow-sm" : cx("font-semibold", TEXT_ON_INSET, "hover:text-zinc-900"),
                  )}
                >
                  {opt.label}
                  {active ? (sortDir === "asc" ? <ArrowUp size={11} aria-hidden="true" /> : <ArrowDown size={11} aria-hidden="true" />) : null}
                </button>
              );
            })}
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className={cx("text-[11px] font-semibold uppercase tracking-[0.06em]", TEXT_AUX)}>Status</span>
          <div role="group" aria-label="Filter pools by status" className="flex flex-wrap items-center gap-1">
            {STATUS_OPTIONS.map((opt) => {
              const active = opt.id === statusFilter;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStatusFilter(opt.id)}
                  className={cx(
                    "rounded-full border px-2.5 py-1.5 text-[11px] font-semibold",
                    TRANSITION,
                    FOCUS,
                    active ? "border-sky-100 bg-sky-50 text-sky-700" : cx(BORDER, "bg-white", TEXT_AUX, "hover:text-zinc-900"),
                  )}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <ul aria-label="Capacity pools" className="min-h-0 flex-1 overflow-y-auto p-1.5 [scrollbar-width:thin]">
        {rows.map((pool) => {
          const status = poolStatus(pool);
          const selected = pool.id === selectedId;
          const pinned = pool.id === pinnedId;
          return (
            <li key={pool.id} className="flex items-stretch gap-1">
              <button
                type="button"
                onClick={() => onSelect(pool.id)}
                aria-pressed={selected}
                className={cx(
                  "flex min-w-0 flex-1 items-center gap-3 rounded-lg px-2.5 py-2.5 text-left",
                  TRANSITION,
                  FOCUS,
                  selected ? "border border-sky-100 bg-sky-50" : "border border-transparent hover:bg-zinc-50",
                )}
              >
                <span
                  aria-hidden="true"
                  className="size-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: STATUS_DOT[status] }}
                />
                <div className="min-w-0 flex-1">
                  <p className={cx("truncate text-sm font-semibold", selected ? "text-sky-700" : TEXT_PRIMARY)}>{pool.name}</p>
                  <p className={cx("mt-0.5 truncate text-[11px] font-medium", TEXT_ON_INSET)}>
                    {pool.region} · {pool.resourceType}
                  </p>
                </div>
                <MiniTrend pool={pool} />
                <div className="w-16 shrink-0 text-right">
                  <p className={cx("text-[12px] font-semibold", NUM, STATUS_TEXT[status])}>{pool.utilizationPct.toFixed(0)}%</p>
                  <p className={cx("text-[10px] font-medium", NUM, TEXT_ON_INSET)}>{formatUSD(committedSpend(pool))}</p>
                </div>
              </button>
              <button
                type="button"
                onClick={() => onPin(pool.id)}
                aria-pressed={pinned}
                aria-label={pinned ? `Unpin ${pool.name} from inspector` : `Pin ${pool.name} to inspector`}
                className={cx(
                  "flex size-7 shrink-0 items-center justify-center self-center rounded-md",
                  TRANSITION,
                  FOCUS,
                  pinned ? "text-sky-700" : "text-zinc-300 hover:text-zinc-500",
                )}
              >
                <Pin size={13} aria-hidden="true" fill={pinned ? "currentColor" : "none"} />
              </button>
            </li>
          );
        })}
      </ul>

      <div className={cx("border-t p-3 text-center text-[11px] font-medium", BORDER, TEXT_AUX)}>
        <span className={NUM}>
          {rows.length} of {POOLS.length} pools shown · {formatUSD(totalSpend)} committed/mo across all pools
        </span>
      </div>
    </div>
  );
}
