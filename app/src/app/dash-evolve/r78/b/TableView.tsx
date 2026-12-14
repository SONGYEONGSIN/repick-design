"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Search } from "lucide-react";
import type { Column, FlatRow, Metric } from "./data";
import { METRIC_LABEL } from "./data";
import type { Selection } from "./Heatmap";
import { FOCUS_RING, getBucket } from "./lib";

type SortKey = "cluster" | "time" | "value";
type SortDir = "asc" | "desc";

/**
 * The required accessible fallback for the heatmap: the identical dataset
 * as real, sortable, filterable text rows — every value a screen reader or
 * color-blind reader can get without relying on cell color at all. Clicking
 * a row reuses the exact same `onSelectCell` the grid cells call, so the
 * drill-down panel narrows the same way regardless of which view produced
 * the click.
 */
export function TableView({
  rows,
  columns,
  metric,
  selection,
  onSelectCell,
}: {
  rows: FlatRow[];
  columns: Column[];
  metric: Metric;
  selection: Selection;
  onSelectCell: (clusterId: string, columnId: string) => void;
}) {
  const [sortKey, setSortKey] = useState<SortKey>("value");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<number | "all">("all");

  const columnOrder = useMemo(() => new Map(columns.map((c, i) => [c.id, i])), [columns]);

  const filtered = rows.filter((row) => {
    const matchesSearch =
      search.trim().length === 0 ||
      row.clusterLabel.toLowerCase().includes(search.toLowerCase()) ||
      row.region.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || getBucket(row.value).min === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const sorted = [...filtered].sort((a, b) => {
    let cmp = 0;
    if (sortKey === "cluster") cmp = a.clusterLabel.localeCompare(b.clusterLabel);
    else if (sortKey === "time") cmp = (columnOrder.get(a.columnId) ?? 0) - (columnOrder.get(b.columnId) ?? 0);
    else cmp = a.value - b.value;
    return sortDir === "asc" ? cmp : -cmp;
  });

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "value" ? "desc" : "asc");
    }
  }

  const statusOptions = [
    { value: "all" as const, label: "All statuses" },
    { value: 88, label: "Critical" },
    { value: 75, label: "Very high" },
    { value: 60, label: "High" },
    { value: 45, label: "Elevated" },
    { value: 30, label: "Moderate" },
    { value: 15, label: "Low" },
    { value: 0, label: "Idle" },
  ];

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex min-w-0 flex-wrap items-center gap-2.5">
        <label className="relative flex min-w-0 flex-1 items-center sm:max-w-xs">
          <span className="sr-only">Search clusters or regions</span>
          <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-zinc-500" aria-hidden="true" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search cluster or region…"
            className={`${FOCUS_RING} h-9 w-full min-w-0 rounded-lg border border-white/10 bg-zinc-950 pl-8 pr-3 text-xs text-zinc-100 placeholder:text-zinc-500`}
          />
        </label>
        <label className="flex min-w-0 shrink-0 items-center gap-1.5">
          <span className="sr-only">Filter by status</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value === "all" ? "all" : Number(e.target.value))}
            className={`${FOCUS_RING} h-9 shrink-0 rounded-lg border border-white/10 bg-zinc-950 px-2.5 text-xs text-zinc-100`}
          >
            {statusOptions.map((opt) => (
              <option key={opt.label} value={opt.value} className="bg-zinc-900 text-zinc-100">
                {opt.label}
              </option>
            ))}
          </select>
        </label>
        <p className="shrink-0 text-xs text-zinc-400">
          <span className="tabular-nums text-zinc-200">{sorted.length}</span> of {rows.length} rows
        </p>
      </div>

      {/* desktop: table-fixed, % widths, no horizontal scroll needed */}
      <div className="hidden overflow-hidden rounded-lg border border-white/10 lg:block">
        <table className="w-full table-fixed border-collapse text-sm">
          <caption className="sr-only">
            {METRIC_LABEL[metric]} utilization, {sorted.length} rows, sorted by {sortKey} {sortDir === "asc" ? "ascending" : "descending"}.
          </caption>
          <colgroup>
            <col className="w-[30%]" />
            <col className="w-[20%]" />
            <col className="w-[16%]" />
            <col className="w-[34%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-white/10 bg-zinc-950/60 text-left text-[11px] font-medium uppercase tracking-wide text-zinc-400">
              <th scope="col" className="px-4 py-2.5">
                <SortButton label="Cluster" active={sortKey === "cluster"} dir={sortDir} onClick={() => toggleSort("cluster")} />
              </th>
              <th scope="col" className="px-3 py-2.5">
                <SortButton label="Time" active={sortKey === "time"} dir={sortDir} onClick={() => toggleSort("time")} />
              </th>
              <th scope="col" className="px-3 py-2.5">
                <SortButton label="Value" active={sortKey === "value"} dir={sortDir} onClick={() => toggleSort("value")} />
              </th>
              <th scope="col" className="px-4 py-2.5">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-sm text-zinc-400">
                  No rows match this filter.
                </td>
              </tr>
            ) : (
              sorted.slice(0, 120).map((row) => {
                const bucket = getBucket(row.value);
                const isSelected = selection.clusterId === row.clusterId && selection.columnId === row.columnId;
                return (
                  <tr key={row.id} className={`border-b border-white/5 last:border-b-0 ${isSelected ? "bg-amber-500/10" : "hover:bg-white/5"}`}>
                    <td className="min-w-0 px-4 py-2.5">
                      <button
                        type="button"
                        onClick={() => onSelectCell(row.clusterId, row.columnId)}
                        className={`${FOCUS_RING} -ml-1 flex min-w-0 flex-col items-start rounded-md px-1 py-0.5 text-left`}
                      >
                        <span className="truncate text-sm font-medium text-zinc-100">{row.clusterLabel}</span>
                        <span className="w-full truncate text-xs font-normal text-zinc-400">{row.region}</span>
                      </button>
                    </td>
                    <td className="min-w-0 px-3 py-2.5 text-zinc-300">{row.columnLabel}</td>
                    <td className="min-w-0 px-3 py-2.5 tabular-nums font-medium text-zinc-100">{row.value}%</td>
                    <td className="min-w-0 px-4 py-2.5">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ${bucket.bg} ${bucket.text}`}>
                        {bucket.name}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* mobile: stacked cards — avoids a second horizontal-scroll container */}
      <div className="flex min-w-0 flex-col gap-2.5 lg:hidden">
        {sorted.length === 0 ? (
          <p className="py-6 text-center text-sm text-zinc-400">No rows match this filter.</p>
        ) : (
          sorted.slice(0, 120).map((row) => {
            const bucket = getBucket(row.value);
            const isSelected = selection.clusterId === row.clusterId && selection.columnId === row.columnId;
            return (
              <button
                key={row.id}
                type="button"
                onClick={() => onSelectCell(row.clusterId, row.columnId)}
                className={`${FOCUS_RING} flex min-w-0 flex-col gap-1.5 rounded-lg border border-white/10 p-3 text-left ${
                  isSelected ? "bg-amber-500/10" : "bg-zinc-950 hover:bg-white/5"
                }`}
              >
                <div className="flex min-w-0 items-center justify-between gap-2">
                  <span className="min-w-0 truncate text-sm font-medium text-zinc-100">{row.clusterLabel}</span>
                  <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium ${bucket.bg} ${bucket.text}`}>
                    {bucket.name}
                  </span>
                </div>
                <div className="flex min-w-0 items-center justify-between gap-2 text-xs text-zinc-400">
                  <span className="min-w-0 truncate">
                    {row.region} · {row.columnLabel}
                  </span>
                  <span className="shrink-0 tabular-nums font-medium text-zinc-100">{row.value}%</span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}

function SortButton({ label, active, dir, onClick }: { label: string; active: boolean; dir: SortDir; onClick: () => void }) {
  const Icon = active ? (dir === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${FOCUS_RING} -ml-1 flex items-center gap-1 rounded px-1 py-0.5 ${active ? "text-zinc-100" : "text-zinc-400 hover:text-zinc-100"}`}
    >
      {label}
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
    </button>
  );
}
