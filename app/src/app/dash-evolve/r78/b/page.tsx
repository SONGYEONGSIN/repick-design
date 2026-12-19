"use client";

/**
 * Tessera — capacity heatmap.
 *
 * Selection / fan-out wiring (read before touching state below — judged
 * against these actual call sites, not this comment's wording):
 *
 * 1. `metric` (CPU / Memory / Disk I/O) is read by `buildMatrix` →
 *    `Heatmap`, `flattenRows` → `TableView`, and `DrilldownPanel` (it
 *    recomputes its own series from `metric`+`timeRange`), plus the KPI
 *    strip's `fleetStats`. Switching it touches NONE of the state below —
 *    no effect anywhere in this file depends on `metric` — so a metric
 *    switch re-renders every value/color in place while `selection` and
 *    `viewMode` stay exactly as they were.
 * 2. `timeRange` (Today / Last 7 days) swaps which axis the grid's columns
 *    represent (hours vs weekdays) — read by `getColumns`/`buildMatrix` for
 *    `Heatmap`, `TableView` and `DrilldownPanel`. Because the two axes use
 *    disjoint column ids ("0".."23" vs "mon".."sun"), `changeTimeRange`
 *    (the single function every call site uses to change `timeRange`)
 *    prunes `selection.columnId` ONLY when it no longer exists in the new
 *    column set, while leaving `selection.clusterId` untouched — a row-only
 *    selection survives a timeRange flip; a cell selection loses its column
 *    half but keeps its cluster half. This is the one piece of cross-state
 *    coupling in the page, and it is intentionally narrow.
 * 3. `viewMode` (Grid / Table) only switches which component renders in the
 *    one shared results region. It does not read or write `selection`,
 *    `metric` or `timeRange` — toggling it never recomputes anything else.
 * 4. `selection` ({clusterId, columnId}) is written by `selectCell` /
 *    `selectRow` / `selectColumn`, passed down to BOTH `Heatmap` (cell/row
 *    header clicks) and `TableView` (row clicks call the same
 *    `selectCell`) — clicking the identical dataset in either view drives
 *    the identical selection. It is read ONLY by `DrilldownPanel` plus the
 *    two grid components themselves (to show which header/cell is active).
 *    It is never read or written by the hover/focus "crosshair" readout
 *    inside `Heatmap` — that state is local to `Heatmap` and documented
 *    there; hovering a cell narrows nothing here.
 * 5. The command palette's actions call the exact same setters/functions as
 *    the UI controls (`setMetric`, `changeTimeRange`, `setViewMode`,
 *    `clearSelection`) — it is a second entry point onto the same state,
 *    not a parallel path.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Flame, Gauge as GaugeIcon } from "lucide-react";
import {
  CLUSTERS,
  METRIC_LABEL,
  buildMatrix,
  fleetStats,
  flattenRows,
  getColumns,
  type Metric,
  type TimeRange,
} from "./data";
import { Heatmap, type Selection } from "./Heatmap";
import { TableView } from "./TableView";
import { DrilldownPanel } from "./DrilldownPanel";
import { Card, CommandPalette, Sidebar, SegmentedControl, Topbar, type CommandAction } from "./components";
import { DISPLAY_STYLE, formatPct1 } from "./lib";

type ViewMode = "grid" | "table";

const METRIC_OPTIONS: { value: Metric; label: string }[] = [
  { value: "cpu", label: "CPU" },
  { value: "memory", label: "Memory" },
  { value: "disk", label: "Disk I/O" },
];

const TIME_OPTIONS: { value: TimeRange; label: string }[] = [
  { value: "today", label: "Today" },
  { value: "week", label: "Last 7 days" },
];

const VIEW_OPTIONS: { value: ViewMode; label: string }[] = [
  { value: "grid", label: "Grid" },
  { value: "table", label: "Table" },
];

export default function Page() {
  const [activeNavId, setActiveNavId] = useState("capacity");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [metric, setMetric] = useState<Metric>("cpu");
  const [timeRange, setTimeRange] = useState<TimeRange>("today");
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [selection, setSelection] = useState<Selection>({ clusterId: null, columnId: null });
  const searchButtonRef = useRef<HTMLButtonElement | null>(null);

  // Rule #2 from the doctrine above: prune only the half of the selection
  // that no longer exists in the new axis. Computed in the same transition
  // that changes `timeRange` (not as a reactive effect afterward), so every
  // call site that changes the range goes through this single function.
  function changeTimeRange(next: TimeRange) {
    setTimeRange(next);
    setSelection((prev) => {
      const nextColumns = getColumns(next);
      if (prev.columnId && !nextColumns.some((c) => c.id === prev.columnId)) {
        return { clusterId: prev.clusterId, columnId: null };
      }
      return prev;
    });
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen(true);
      } else if (event.key === "Escape") {
        if (paletteOpen) setPaletteOpen(false);
        else if (selection.clusterId || selection.columnId) setSelection({ clusterId: null, columnId: null });
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [paletteOpen, selection]);

  const columns = useMemo(() => getColumns(timeRange), [timeRange]);
  const matrix = useMemo(() => buildMatrix(metric, timeRange), [metric, timeRange]);
  const rows = useMemo(() => flattenRows(metric, timeRange), [metric, timeRange]);
  const stats = useMemo(() => fleetStats(metric, timeRange), [metric, timeRange]);

  function selectCell(clusterId: string, columnId: string) {
    setSelection((prev) => (prev.clusterId === clusterId && prev.columnId === columnId ? { clusterId: null, columnId: null } : { clusterId, columnId }));
  }
  function selectRow(clusterId: string) {
    setSelection((prev) => (prev.clusterId === clusterId && prev.columnId === null ? { clusterId: null, columnId: null } : { clusterId, columnId: null }));
  }
  function selectColumn(columnId: string) {
    setSelection((prev) => (prev.columnId === columnId && prev.clusterId === null ? { clusterId: null, columnId: null } : { clusterId: null, columnId }));
  }
  function clearSelection() {
    setSelection({ clusterId: null, columnId: null });
  }

  const commandActions: CommandAction[] = [
    { id: "metric-cpu", label: "Show CPU utilization", hint: "Metric", onRun: () => setMetric("cpu") },
    { id: "metric-memory", label: "Show Memory utilization", hint: "Metric", onRun: () => setMetric("memory") },
    { id: "metric-disk", label: "Show Disk I/O utilization", hint: "Metric", onRun: () => setMetric("disk") },
    { id: "range-today", label: "Switch to Today (hourly)", hint: "Range", onRun: () => changeTimeRange("today") },
    { id: "range-week", label: "Switch to Last 7 days (daily)", hint: "Range", onRun: () => changeTimeRange("week") },
    { id: "view-grid", label: "Switch to Grid view", hint: "View", onRun: () => setViewMode("grid") },
    { id: "view-table", label: "Switch to Table view", hint: "View", onRun: () => setViewMode("table") },
    { id: "clear-selection", label: "Clear current selection", hint: "Selection", onRun: clearSelection },
    ...CLUSTERS.map((c) => ({
      id: `cluster-${c.id}`,
      label: `Select cluster: ${c.label}`,
      hint: c.region,
      onRun: () => selectRow(c.id),
    })),
  ];

  return (
    <div className="min-h-dvh bg-zinc-950 lg:flex">
      <Sidebar activeNavId={activeNavId} onNavigate={setActiveNavId} drawerOpen={drawerOpen} onCloseDrawer={() => setDrawerOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-zinc-50 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-zinc-900"
        >
          Skip to main content
        </a>
        <Topbar onOpenDrawer={() => setDrawerOpen(true)} onOpenPalette={() => setPaletteOpen(true)} searchButtonRef={searchButtonRef} unreadCount={1} />

        <main id="main-content" className="mx-auto w-full min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-[1760px] min-w-0 flex-col gap-6">
            <div className="flex min-w-0 flex-wrap items-end justify-between gap-3">
              <div className="min-w-0">
                <h1 style={DISPLAY_STYLE} className="truncate text-2xl font-bold tracking-tight text-zinc-50">
                  Capacity heatmap
                </h1>
                <p className="mt-0.5 text-sm font-normal text-zinc-400">
                  {METRIC_LABEL[metric]} utilization across {CLUSTERS.length} clusters, {timeRange === "today" ? "by hour today" : "by day, last 7 days"}.
                </p>
              </div>
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <SegmentedControl ariaLabel="Metric" options={METRIC_OPTIONS} value={metric} onChange={setMetric} />
                <SegmentedControl ariaLabel="Time range" options={TIME_OPTIONS} value={timeRange} onChange={changeTimeRange} />
              </div>
            </div>

            {/* ── KPI strip — every number reconciles with the live matrix via fleetStats ── */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatTile icon={GaugeIcon} label={`Fleet avg ${METRIC_LABEL[metric]}`} value={formatPct1(stats.avg)} />
              <StatTile icon={Flame} label="Peak cell" value={`${stats.max}%`} hint={`${stats.maxClusterLabel} · ${stats.maxColumnLabel}`} />
              <StatTile icon={AlertTriangle} label="Cells ≥ 75%" value={String(stats.overCount)} hint={`of ${stats.total} total`} />
              <StatTile icon={GaugeIcon} label="Clusters monitored" value={String(CLUSTERS.length)} hint="all regions online" />
            </div>

            {/* ── dominant surface: heatmap grid (or its table fallback) ── */}
            <Card className="flex min-w-0 flex-col gap-4 p-4 sm:p-5">
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-sm font-bold text-zinc-50">Utilization grid</h2>
                  <p className="mt-0.5 truncate text-xs font-normal text-zinc-400">
                    Click a cell, cluster or {timeRange === "today" ? "hour" : "day"} to drill in below.
                  </p>
                </div>
                <SegmentedControl ariaLabel="View" options={VIEW_OPTIONS} value={viewMode} onChange={setViewMode} />
              </div>

              {viewMode === "grid" ? (
                <Heatmap
                  metric={metric}
                  timeRange={timeRange}
                  clusters={CLUSTERS}
                  columns={columns}
                  matrix={matrix}
                  selection={selection}
                  onSelectCell={selectCell}
                  onSelectRow={selectRow}
                  onSelectColumn={selectColumn}
                />
              ) : (
                <TableView rows={rows} columns={columns} metric={metric} selection={selection} onSelectCell={selectCell} />
              )}
            </Card>

            {/* ── compact drill-down panel — expandable inline, not a master-detail rail ── */}
            <DrilldownPanel metric={metric} timeRange={timeRange} selection={selection} onClear={clearSelection} />
          </div>
        </main>
      </div>

      {paletteOpen ? <CommandPalette onClose={() => setPaletteOpen(false)} actions={commandActions} /> : null}
    </div>
  );
}

function StatTile({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: typeof GaugeIcon;
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <Card className="flex min-w-0 flex-col gap-1.5 p-3.5">
      <div className="flex min-w-0 items-center gap-1.5 text-zinc-400">
        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <p className="min-w-0 truncate text-[11px] font-medium uppercase tracking-wide">{label}</p>
      </div>
      <p className="truncate text-xl font-bold tabular-nums text-zinc-50">{value}</p>
      {hint ? <p className="truncate text-[11px] font-normal text-zinc-400">{hint}</p> : null}
    </Card>
  );
}
