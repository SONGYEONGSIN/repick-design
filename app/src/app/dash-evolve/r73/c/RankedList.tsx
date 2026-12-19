"use client";

import { useMemo, useState } from "react";
import { ArrowUp, ArrowDown, ArrowUpDown, Pin, PinOff, X } from "lucide-react";
import { REGIONS, STATUS_LABEL, STATUS_STYLE, formatCompact, type Period, type Status } from "./data";
import { FOCUS_RING } from "./ui";

type SortKey = "requests" | "p95" | "uptime";
type StatusFilter = "all" | Status;

const SORTS: { id: SortKey; label: string }[] = [
  { id: "requests", label: "Requests" },
  { id: "p95", label: "Latency" },
  { id: "uptime", label: "Uptime" },
];

const FILTERS: { id: StatusFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "healthy", label: "Healthy" },
  { id: "degraded", label: "Degraded" },
  { id: "incident", label: "Incident" },
];

function Sparkline({ values, status }: { values: number[]; status: Status }) {
  const w = 56;
  const h = 20;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const points = values
    .map((v, i) => {
      const x = Number(((i / (values.length - 1)) * w).toFixed(2));
      const y = Number((h - ((v - min) / range) * h).toFixed(2));
      return `${x},${y}`;
    })
    .join(" ");
  const stroke = status === "incident" ? "stroke-red-500" : status === "degraded" ? "stroke-amber-500" : "stroke-lime-600";
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-5 w-14 shrink-0" aria-hidden="true">
      <polyline points={points} fill="none" className={stroke} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function RankedList({
  period,
  activeRegionId,
  onSelect,
  onClearActive,
  pinned,
  onTogglePin,
  statusFilter,
  onStatusFilterChange,
  sortKey,
  onSortKeyChange,
}: {
  period: Period;
  activeRegionId: string | null;
  onSelect: (id: string) => void;
  onClearActive: () => void;
  pinned: Set<string>;
  onTogglePin: (id: string) => void;
  statusFilter: StatusFilter;
  onStatusFilterChange: (s: StatusFilter) => void;
  sortKey: SortKey;
  onSortKeyChange: (s: SortKey) => void;
}) {
  const [sortAsc, setSortAsc] = useState(false);

  const rows = useMemo(() => {
    let list = REGIONS.filter((r) => statusFilter === "all" || r.metrics[period].status === statusFilter);
    list = [...list].sort((a, b) => {
      const av = a.metrics[period][sortKey];
      const bv = b.metrics[period][sortKey];
      return sortAsc ? av - bv : bv - av;
    });
    if (activeRegionId) {
      const idx = list.findIndex((r) => r.id === activeRegionId);
      if (idx > 0) {
        const [match] = list.splice(idx, 1);
        list.unshift(match);
      }
    }
    return list;
  }, [period, statusFilter, sortKey, sortAsc, activeRegionId]);

  const activeRegion = REGIONS.find((r) => r.id === activeRegionId) ?? null;

  // Pinned strip: a click-driven "watchlist" that is scoped to ONLY this small strip widget.
  // It deliberately never reorders, filters, or restyles the ranked list body below — pinning
  // a region here and selecting a region on the map are two independent axes on purpose.
  const pinnedRegions = REGIONS.filter((r) => pinned.has(r.id));

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5">
        <h2 className="text-[15px] font-semibold text-zinc-900">Regions</h2>
        <div className="flex items-center gap-1 rounded-lg bg-zinc-100 p-1" role="group" aria-label="Filter by status">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => onStatusFilterChange(f.id)}
              aria-pressed={statusFilter === f.id}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors motion-reduce:transition-none ${FOCUS_RING} ${
                statusFilter === f.id ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-5 pt-3">
        <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">Sort by</span>
        <div className="flex items-center gap-1">
          {SORTS.map((s) => {
            const isActive = sortKey === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  if (isActive) setSortAsc((v) => !v);
                  else {
                    onSortKeyChange(s.id);
                    setSortAsc(s.id === "p95");
                  }
                }}
                aria-pressed={isActive}
                className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium ${FOCUS_RING} ${
                  isActive ? "bg-lime-50 text-lime-800" : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700"
                }`}
              >
                {s.label}
                {isActive ? (
                  sortAsc ? <ArrowUp className="h-3 w-3" aria-hidden="true" /> : <ArrowDown className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <ArrowUpDown className="h-3 w-3 opacity-50" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {activeRegion ? (
        <div className="mx-5 mt-3 flex items-center gap-2 rounded-lg bg-lime-50 px-3 py-2 text-xs font-medium text-lime-800 ring-1 ring-inset ring-lime-200">
          Showing first: {activeRegion.name} ({activeRegion.code})
          <button
            type="button"
            onClick={onClearActive}
            aria-label={`Clear selection: ${activeRegion.name}`}
            className={`ml-auto rounded p-0.5 hover:bg-lime-100 ${FOCUS_RING}`}
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      ) : null}

      {pinnedRegions.length > 0 ? (
        <div className="mx-5 mt-3 flex flex-wrap gap-1.5 border-b border-zinc-100 pb-3">
          {pinnedRegions.map((r) => (
            <span
              key={r.id}
              className="flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 py-1 pl-2.5 pr-1.5 text-xs font-medium text-zinc-700"
            >
              <span className={`h-1.5 w-1.5 rounded-full ${STATUS_STYLE[r.metrics[period].status].dot}`} aria-hidden="true" />
              {r.code}
              <span className="tabular-nums text-zinc-500">{r.metrics[period].uptime.toFixed(2)}%</span>
              <button
                type="button"
                onClick={() => onTogglePin(r.id)}
                aria-label={`Unpin ${r.name}`}
                className={`ml-0.5 rounded-full p-0.5 text-zinc-500 hover:bg-zinc-200 hover:text-zinc-700 ${FOCUS_RING}`}
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      ) : null}

      <ul className="mt-2 flex-1 divide-y divide-zinc-100 overflow-y-auto px-2 pb-3">
        {rows.map((r) => {
          const m = r.metrics[period];
          const style = STATUS_STYLE[m.status];
          const isActive = activeRegionId === r.id;
          const isPinned = pinned.has(r.id);
          return (
            <li key={r.id}>
              <div
                className={`flex items-center gap-3 rounded-lg px-3 py-3 transition-colors motion-reduce:transition-none ${
                  isActive ? "bg-lime-50 ring-1 ring-inset ring-lime-300" : "hover:bg-zinc-50"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelect(r.id)}
                  aria-pressed={isActive}
                  className={`flex min-w-0 flex-1 items-center gap-3 rounded-md text-left ${FOCUS_RING}`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${style.badge}`}
                    aria-hidden="true"
                  >
                    {r.code}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5">
                      <span className="truncate text-sm font-medium text-zinc-900">{r.name}</span>
                    </span>
                    <span className="flex items-center gap-1.5 text-xs text-zinc-600">
                      <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-medium ${style.badge}`}>
                        {STATUS_LABEL[m.status]}
                      </span>
                      <span className="min-w-0 break-words">
                        {r.city}, {r.country}
                      </span>
                    </span>
                  </span>
                  <Sparkline values={m.spark} status={m.status} />
                  <span className="shrink-0 text-right">
                    <span className="block text-sm font-semibold tabular-nums text-zinc-900">{formatCompact(m.requests)}</span>
                    <span className="block text-xs tabular-nums text-zinc-600">
                      {m.p95}ms · {m.uptime.toFixed(2)}%
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onTogglePin(r.id)}
                  aria-label={isPinned ? `Unpin ${r.name}` : `Pin ${r.name}`}
                  aria-pressed={isPinned}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700 ${FOCUS_RING} ${
                    isPinned ? "text-orange-600" : ""
                  }`}
                >
                  {isPinned ? <PinOff className="h-4 w-4" aria-hidden="true" /> : <Pin className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
            </li>
          );
        })}
        {rows.length === 0 ? <li className="px-3 py-8 text-center text-sm text-zinc-500">No regions match this filter.</li> : null}
      </ul>
    </div>
  );
}
