"use client";

import { X } from "lucide-react";
import {
  CLUSTERS,
  buildMatrix,
  fleetAverageSeries,
  fleetStats,
  getClusterSeries,
  getColumnRanking,
  getColumns,
  type Metric,
  type TimeRange,
} from "./data";
import type { Selection } from "./Heatmap";
import { Sparkline } from "./Sparkline";
import { formatPct1, getBucket } from "./lib";

/**
 * Compact drill-down panel — an expandable inline panel beneath the grid,
 * not a full master-detail rail. It only ever reads `selection` (set
 * exclusively by clicks/Enter on the grid or table, never by hover) plus
 * `metric`/`timeRange` to recompute its own series from `data.ts`. It never
 * reads crosshair/hover state from `Heatmap`, and it never resets
 * `selection` itself — that narrowing/clearing logic lives in the page.
 */
export function DrilldownPanel({
  metric,
  timeRange,
  selection,
  onClear,
}: {
  metric: Metric;
  timeRange: TimeRange;
  selection: Selection;
  onClear: () => void;
}) {
  const columns = getColumns(timeRange);
  const isActive = selection.clusterId !== null || selection.columnId !== null;

  let title = "Fleet overview";
  let subtitle = `No selection — showing the ${timeRange === "today" ? "24h" : "7d"} fleet average across all ${CLUSTERS.length} clusters.`;
  let series: number[] = fleetAverageSeries(metric, timeRange);
  let highlightIndex: number | null = null;
  let body: React.ReactNode = null;

  if (selection.clusterId && selection.columnId) {
    const cluster = CLUSTERS.find((c) => c.id === selection.clusterId)!;
    const column = columns.find((c) => c.id === selection.columnId)!;
    const fullSeries = getClusterSeries(metric, timeRange, cluster.id);
    const ci = columns.findIndex((c) => c.id === column.id);
    const value = fullSeries[ci];
    const bucket = getBucket(value);
    const avg = Math.round((fullSeries.reduce((a, b) => a + b, 0) / fullSeries.length) * 10) / 10;
    title = `${cluster.label} at ${column.label}`;
    subtitle = cluster.region;
    series = fullSeries;
    highlightIndex = ci;
    body = (
      <>
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">Value</p>
            <p className="mt-0.5 text-2xl font-bold tabular-nums text-zinc-50">{value}%</p>
          </div>
          <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium ${bucket.bg} ${bucket.text}`}>{bucket.name}</span>
        </div>
        <p className="text-xs text-zinc-400">
          Cluster {timeRange === "today" ? "24h" : "7d"} avg: <span className="tabular-nums text-zinc-200">{formatPct1(avg)}</span> —{" "}
          {value >= avg ? `${formatPct1(value - avg)} above` : `${formatPct1(avg - value)} below`} its own baseline.
        </p>
      </>
    );
  } else if (selection.clusterId) {
    const cluster = CLUSTERS.find((c) => c.id === selection.clusterId)!;
    const fullSeries = getClusterSeries(metric, timeRange, cluster.id);
    const max = Math.max(...fullSeries);
    const min = Math.min(...fullSeries);
    const avg = Math.round((fullSeries.reduce((a, b) => a + b, 0) / fullSeries.length) * 10) / 10;
    const peakIdx = fullSeries.indexOf(max);
    title = cluster.label;
    subtitle = cluster.region;
    series = fullSeries;
    highlightIndex = peakIdx;
    body = (
      <>
        <div className="grid grid-cols-3 gap-2">
          <Stat label="Peak" value={`${max}%`} />
          <Stat label="Average" value={formatPct1(avg)} />
          <Stat label="Lowest" value={`${min}%`} />
        </div>
        <p className="text-xs text-zinc-400">
          Peaks at <span className="text-zinc-200">{columns[peakIdx]?.label}</span> across the {timeRange === "today" ? "24h" : "7-day"} window shown.
        </p>
      </>
    );
  } else if (selection.columnId) {
    const column = columns.find((c) => c.id === selection.columnId)!;
    const ranking = getColumnRanking(metric, timeRange, column.id);
    const top = ranking[0];
    title = column.label;
    subtitle = `Ranked across all ${CLUSTERS.length} clusters`;
    const matrix = buildMatrix(metric, timeRange);
    const ci = columns.findIndex((c) => c.id === column.id);
    series = matrix.map((row) => row[ci]);
    body = (
      <ul className="flex min-w-0 flex-col gap-1.5">
        {ranking.map((r, i) => {
          const bucket = getBucket(r.value);
          return (
            <li key={r.clusterId} className="flex min-w-0 items-center gap-2 text-xs">
              <span className="w-4 shrink-0 text-right tabular-nums text-zinc-500">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate text-zinc-200">{r.clusterLabel}</span>
              <span className="h-1.5 w-16 shrink-0 overflow-hidden rounded-full bg-zinc-800">
                <span className={`block h-full rounded-full ${bucket.bg}`} style={{ width: `${r.value}%` }} />
              </span>
              <span className="w-9 shrink-0 text-right tabular-nums font-medium text-zinc-100">{r.value}%</span>
            </li>
          );
        })}
      </ul>
    );
    highlightIndex = top ? CLUSTERS.findIndex((c) => c.id === top.clusterId) : null;
  } else {
    const stats = fleetStats(metric, timeRange);
    body = (
      <div className="grid grid-cols-3 gap-2">
        <Stat label="Fleet avg" value={formatPct1(stats.avg)} />
        <Stat label="Peak cell" value={`${stats.max}%`} />
        <Stat label="At-risk cells" value={String(stats.overCount)} />
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-xl border border-white/10 bg-zinc-950 p-4">
      <div className="flex min-w-0 items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-bold text-zinc-50">{title}</h3>
          <p className="truncate text-xs font-normal text-zinc-400">{subtitle}</p>
        </div>
        {isActive ? (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear selection"
            className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {body}

      <div>
        <Sparkline values={series} highlightIndex={highlightIndex} />
        <div className="mt-1 flex items-center justify-between text-[10px] text-zinc-500">
          <span>{columns[0]?.shortLabel || columns[0]?.label}</span>
          <span>{columns[columns.length - 1]?.shortLabel || columns[columns.length - 1]?.label}</span>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0 rounded-lg border border-white/10 bg-zinc-900 px-2.5 py-2">
      <p className="truncate text-[10px] font-medium uppercase tracking-wide text-zinc-400">{label}</p>
      <p className="mt-0.5 truncate text-sm font-bold tabular-nums text-zinc-50">{value}</p>
    </div>
  );
}
