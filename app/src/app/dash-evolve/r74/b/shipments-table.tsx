"use client";

import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  ChevronDown,
  ChevronRight,
  Clipboard,
  Columns3,
  Filter,
  LayoutList,
  Rows3,
  X,
} from "lucide-react";
import type { Load, LoadStatus } from "./data";
import {
  currencyFmt,
  DispatcherAvatar,
  FOCUS_RING,
  MarginTag,
  numberFmt,
  StatusBadge,
} from "./ui";

type SortKey = "id" | "eta" | "miles" | "rate" | "margin";
type SortDir = "asc" | "desc";
type Density = "comfortable" | "compact";
type OptionalCol = "mode" | "miles" | "dispatcher";

const ALL_STATUSES: LoadStatus[] = [
  "Scheduled",
  "In Transit",
  "At Risk",
  "Delayed",
  "Delivered",
  "Cancelled",
];

// Column order as rendered. `select` and `loadId` (which also carries the expand toggle) are
// always present; the three OptionalCol entries can be hidden via the column-visibility menu.
type ColKey = "select" | "loadId" | "shipper" | "lane" | "carrier" | "mode" | "status" | "eta" | "miles" | "rate" | "margin" | "dispatcher";

const WEIGHTS: Record<ColKey, number> = {
  select: 4,
  loadId: 9,
  shipper: 10,
  lane: 12,
  carrier: 9,
  mode: 7,
  status: 13,
  eta: 7,
  miles: 6,
  rate: 8,
  margin: 8,
  dispatcher: 7,
};

// Per-cell horizontal padding (px-3 = 12px each side) and the available content width this grid
// is tuned against. The narrowest desktop width this page is checked at is a 1280px viewport, but
// a vertical scrollbar can take ~16px of that away from the actual document width (observed at
// 1264px/1350px — exactly 16px under 1280/1366), so the basis here assumes 1264px, minus a 240px
// sidebar and 24px of shell padding on each side. A further fixed SLACK_PX is subtracted from the
// budget once (not per column) so the allocated columns never add up to the full basis width,
// leaving guaranteed breathing room instead of exactly filling it. Percentages are computed by
// budgeting (width − total per-cell padding − slack) across the visible columns' weights, THEN
// adding the padding back per column and converting to a % of the full width, so the row always
// sums to exactly 100% no matter which optional columns are toggled on or off. Every cell also
// carries `overflow-hidden` (see RowGroup) as a hard backstop so no cell's content — e.g. a status
// badge — can ever bleed past its column and register as page-level overflow.
const CELL_PAD_PX = 24;
const SLACK_PX = 16;
const BASIS_PX = 976;

function computeColWidths(cols: ColKey[]): Record<ColKey, string> {
  const overhead = cols.length * CELL_PAD_PX + SLACK_PX;
  const budget = Math.max(BASIS_PX - overhead, 0);
  const totalWeight = cols.reduce((sum, c) => sum + WEIGHTS[c], 0);
  const raw = cols.map((c) => {
    const px = (WEIGHTS[c] / totalWeight) * budget + CELL_PAD_PX;
    return (px / BASIS_PX) * 100;
  });
  // The columns intentionally sum to less than 100% — (BASIS_PX − SLACK_PX) / BASIS_PX worth —
  // so SLACK_PX of guaranteed empty margin is always left over on the right, not just rounded
  // away. Only floating-point rounding drift is corrected onto the last column here, never the
  // slack itself.
  const targetTotalPct = ((BASIS_PX - SLACK_PX) / BASIS_PX) * 100;
  const rounded = raw.map((p) => Math.round(p * 100) / 100);
  const drift = targetTotalPct - rounded.reduce((a, b) => a + b, 0);
  rounded[rounded.length - 1] = Math.round((rounded[rounded.length - 1] + drift) * 100) / 100;
  const out = {} as Record<ColKey, string>;
  cols.forEach((c, i) => {
    out[c] = `${rounded[i]}%`;
  });
  return out;
}

function sortLoads(rows: Load[], key: SortKey, dir: SortDir): Load[] {
  const sorted = [...rows].sort((a, b) => {
    let cmp = 0;
    if (key === "id") cmp = a.id.localeCompare(b.id);
    else if (key === "eta") cmp = a.etaSortKey - b.etaSortKey;
    else if (key === "miles") cmp = a.miles - b.miles;
    else if (key === "rate") cmp = a.rate - b.rate;
    else {
      const am = a.status === "Cancelled" ? -Infinity : ((a.rate - a.cost) / a.rate) * 100;
      const bm = b.status === "Cancelled" ? -Infinity : ((b.rate - b.cost) / b.rate) * 100;
      cmp = am - bm;
    }
    return dir === "asc" ? cmp : -cmp;
  });
  return sorted;
}

function SortHeader({
  label,
  sortKey,
  active,
  dir,
  align,
  onSort,
}: {
  label: string;
  sortKey: SortKey;
  active: boolean;
  dir: SortDir;
  align: "left" | "right";
  onSort: (key: SortKey) => void;
}) {
  const Icon = active ? (dir === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown;
  return (
    <th
      scope="col"
      aria-sort={active ? (dir === "asc" ? "ascending" : "descending") : "none"}
      className={`px-3 py-2 ${align === "right" ? "text-right" : "text-left"}`}
    >
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={`inline-flex min-w-0 max-w-full items-center gap-1 text-[11px] font-medium uppercase tracking-wide text-zinc-500 hover:text-zinc-900 ${FOCUS_RING} ${
          align === "right" ? "justify-end" : "justify-start"
        }`}
      >
        {align === "right" && <Icon className="h-3 w-3 shrink-0 text-zinc-400" aria-hidden="true" />}
        <span className="min-w-0 truncate">{label}</span>
        {align === "left" && <Icon className="h-3 w-3 shrink-0 text-zinc-400" aria-hidden="true" />}
      </button>
    </th>
  );
}

function PlainHeader({ label, align = "left" }: { label: string; align?: "left" | "right" }) {
  return (
    <th
      scope="col"
      className={`px-3 py-2 text-[11px] font-medium uppercase tracking-wide text-zinc-500 ${
        align === "right" ? "text-right" : "text-left"
      }`}
    >
      {label}
    </th>
  );
}

export function ShipmentsTable({
  rows,
  isFiltering,
  checkedStatuses,
  onToggleStatus,
  expandedId,
  onToggleExpand,
}: {
  rows: Load[];
  isFiltering: boolean;
  checkedStatuses: Set<LoadStatus>;
  onToggleStatus: (s: LoadStatus) => void;
  expandedId: string | null;
  onToggleExpand: (id: string) => void;
}) {
  // Sort is purely a display concern for this grid: nothing outside this component reads it.
  const [sortKey, setSortKey] = useState<SortKey>("eta");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  // Row checkbox selection. Its ONLY two readers are the floating batch-action bar and the small
  // "N selected" count in the toolbar below — it never feeds sort, filter, or the expand row.
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  // Density only changes row padding/text size; it never touches which rows exist or their order.
  const [density, setDensity] = useState<Density>("comfortable");
  // Column visibility is its own axis: it changes which <col>/<td> render and feeds the width
  // calculator above, nothing else.
  const [visibleOptional, setVisibleOptional] = useState<Set<OptionalCol>>(
    new Set<OptionalCol>(["mode", "miles", "dispatcher"]),
  );
  const [filterMenuOpen, setFilterMenuOpen] = useState(false);
  const [columnMenuOpen, setColumnMenuOpen] = useState(false);
  const [liveMessage, setLiveMessage] = useState("");

  const cols = useMemo<ColKey[]>(() => {
    const base: ColKey[] = ["select", "loadId", "shipper", "lane", "carrier"];
    const withMode: ColKey[] = visibleOptional.has("mode") ? [...base, "mode"] : base;
    const withStatus: ColKey[] = [...withMode, "status", "eta"];
    const withMiles: ColKey[] = visibleOptional.has("miles") ? [...withStatus, "miles"] : withStatus;
    const withRateMargin: ColKey[] = [...withMiles, "rate", "margin"];
    return visibleOptional.has("dispatcher") ? [...withRateMargin, "dispatcher"] : withRateMargin;
  }, [visibleOptional]);

  const widths = useMemo(() => computeColWidths(cols), [cols]);
  const sorted = useMemo(() => sortLoads(rows, sortKey, sortDir), [rows, sortKey, sortDir]);

  function handleSort(key: SortKey) {
    let nextDir: SortDir = "asc";
    if (key === sortKey) {
      nextDir = sortDir === "asc" ? "desc" : "asc";
      setSortDir(nextDir);
    } else {
      setSortKey(key);
      setSortDir(key === "margin" || key === "rate" ? "desc" : "asc");
      nextDir = key === "margin" || key === "rate" ? "desc" : "asc";
    }
    const labels: Record<SortKey, string> = {
      id: "Load ID",
      eta: "ETA",
      miles: "Miles",
      rate: "Rate",
      margin: "Margin",
    };
    setLiveMessage(`Sorted by ${labels[key]}, ${nextDir === "asc" ? "ascending" : "descending"}.`);
  }

  function toggleSelect(id: string) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleSelectAllVisible() {
    setSelectedIds((prev) => {
      const allSelected = sorted.length > 0 && sorted.every((r) => prev.has(r.id));
      if (allSelected) return new Set();
      return new Set(sorted.map((r) => r.id));
    });
  }

  async function copySelected() {
    const ids = Array.from(selectedIds);
    const text = ids.join(", ");
    try {
      await navigator.clipboard.writeText(text);
      setLiveMessage(`Copied ${ids.length} load ID${ids.length === 1 ? "" : "s"} to clipboard.`);
    } catch {
      setLiveMessage("Could not copy — clipboard access was blocked.");
    }
  }

  const allVisibleSelected = sorted.length > 0 && sorted.every((r) => selectedIds.has(r.id));
  const someVisibleSelected = sorted.some((r) => selectedIds.has(r.id));

  return (
    <section className="flex min-h-0 flex-1 flex-col rounded-xl border border-zinc-200 bg-white shadow-sm">
      {/* Shared status line for sort changes and clipboard actions — never a per-row tooltip,
          which would add to each row's unclipped layout box even while invisible. */}
      <p aria-live="polite" className="sr-only">
        {liveMessage}
      </p>

      <div className="flex flex-wrap items-center gap-2 border-b border-zinc-200 px-4 py-3">
        <h2 className="mr-1 text-[14px] font-semibold text-zinc-900">Load board</h2>
        <span className="text-[12px] font-normal text-zinc-500">
          {sorted.length} load{sorted.length === 1 ? "" : "s"}
        </span>

        <div className="relative ml-auto">
          <button
            type="button"
            onClick={() => {
              setColumnMenuOpen(false);
              setFilterMenuOpen((v) => !v);
            }}
            aria-expanded={filterMenuOpen}
            className={`flex items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-[12px] font-medium text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
          >
            <Filter className="h-3.5 w-3.5" aria-hidden="true" />
            Status
            {checkedStatuses.size < ALL_STATUSES.length && (
              <span className="rounded-full bg-emerald-100 px-1.5 text-[10px] font-semibold text-emerald-800">
                {checkedStatuses.size}
              </span>
            )}
          </button>
          {filterMenuOpen && (
            <div
              role="group"
              aria-label="Filter by status"
              className="absolute right-0 z-20 mt-1 w-48 rounded-lg border border-zinc-200 bg-white p-2 shadow-lg"
            >
              {ALL_STATUSES.map((s) => {
                const checked = checkedStatuses.has(s);
                return (
                  <button
                    key={s}
                    type="button"
                    onClick={() => onToggleStatus(s)}
                    className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12px] font-normal text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        checked ? "border-emerald-700 bg-emerald-700" : "border-zinc-300 bg-white"
                      }`}
                      aria-hidden="true"
                    >
                      {checked && <Check className="h-3 w-3 text-white" />}
                    </span>
                    {s}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setFilterMenuOpen(false)}
                className={`mt-1 flex w-full items-center justify-center gap-1 rounded-md border border-zinc-200 px-2 py-1 text-[11px] font-medium text-zinc-600 hover:bg-zinc-50 ${FOCUS_RING}`}
              >
                Done
              </button>
            </div>
          )}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setFilterMenuOpen(false);
              setColumnMenuOpen((v) => !v);
            }}
            aria-expanded={columnMenuOpen}
            className={`flex items-center gap-1.5 rounded-lg border border-zinc-200 px-2.5 py-1.5 text-[12px] font-medium text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
          >
            <Columns3 className="h-3.5 w-3.5" aria-hidden="true" />
            Columns
          </button>
          {columnMenuOpen && (
            <div
              role="group"
              aria-label="Toggle optional columns"
              className="absolute right-0 z-20 mt-1 w-44 rounded-lg border border-zinc-200 bg-white p-2 shadow-lg"
            >
              {(["mode", "miles", "dispatcher"] as OptionalCol[]).map((c) => {
                const checked = visibleOptional.has(c);
                const label = c === "mode" ? "Mode" : c === "miles" ? "Miles" : "Dispatcher";
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() =>
                      setVisibleOptional((prev) => {
                        const next = new Set(prev);
                        if (next.has(c)) next.delete(c);
                        else next.add(c);
                        return next;
                      })
                    }
                    className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12px] font-normal text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
                  >
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        checked ? "border-emerald-700 bg-emerald-700" : "border-zinc-300 bg-white"
                      }`}
                      aria-hidden="true"
                    >
                      {checked && <Check className="h-3 w-3 text-white" />}
                    </span>
                    {label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div
          role="group"
          aria-label="Row density"
          className="flex items-center gap-0.5 rounded-lg border border-zinc-200 bg-zinc-100 p-0.5"
        >
          <button
            type="button"
            onClick={() => setDensity("comfortable")}
            aria-pressed={density === "comfortable"}
            className={`flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium ${FOCUS_RING} ${
              density === "comfortable" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            <Rows3 className="h-3.5 w-3.5" aria-hidden="true" />
            Comfortable
          </button>
          <button
            type="button"
            onClick={() => setDensity("compact")}
            aria-pressed={density === "compact"}
            className={`flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium ${FOCUS_RING} ${
              density === "compact" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            <LayoutList className="h-3.5 w-3.5" aria-hidden="true" />
            Compact
          </button>
        </div>
      </div>

      {/* Floating batch-action bar: only ever reacts to selectedIds, never to sort/filter/expand. */}
      {someVisibleSelected && (
        <div className="flex items-center gap-3 border-b border-emerald-200 bg-emerald-50 px-4 py-2">
          <span className="text-[12px] font-medium text-emerald-900">
            {selectedIds.size} selected
          </span>
          <button
            type="button"
            onClick={copySelected}
            className={`flex items-center gap-1.5 rounded-md border border-emerald-300 bg-white px-2.5 py-1 text-[12px] font-medium text-emerald-800 hover:bg-emerald-100 ${FOCUS_RING}`}
          >
            <Clipboard className="h-3.5 w-3.5" aria-hidden="true" />
            Copy load IDs
          </button>
          <button
            type="button"
            onClick={() => setSelectedIds(new Set())}
            className={`ml-auto flex items-center gap-1 rounded-md px-2.5 py-1 text-[12px] font-medium text-emerald-800 hover:bg-emerald-100 ${FOCUS_RING}`}
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </button>
        </div>
      )}

      {/* Desktop grid — the dominant surface on this page. Card list below replaces it on mobile
          rather than forcing this many columns into 390px. */}
      <div className="hidden min-h-0 flex-1 md:block">
        <table className="w-full min-w-[720px] table-fixed border-collapse" style={{ tableLayout: "fixed" }}>
          <caption className="sr-only">
            Shipment load board: {sorted.length} freight loads with shipper, lane, carrier, status,
            schedule and rate details.
          </caption>
          <colgroup>
            {cols.map((c) => (
              <col key={c} style={{ width: widths[c] }} />
            ))}
          </colgroup>
          <thead className="border-b border-zinc-200 bg-zinc-50">
            <tr>
              {cols.map((c) => {
                switch (c) {
                  case "select":
                    return (
                      <th key={c} scope="col" className="px-3 py-2">
                        <button
                          type="button"
                          onClick={toggleSelectAllVisible}
                          aria-label={allVisibleSelected ? "Deselect all loads" : "Select all loads"}
                          aria-pressed={allVisibleSelected}
                          className={`flex h-4 w-4 items-center justify-center rounded border ${
                            allVisibleSelected
                              ? "border-emerald-700 bg-emerald-700"
                              : "border-zinc-300 bg-white"
                          } ${FOCUS_RING}`}
                        >
                          {allVisibleSelected && <Check className="h-3 w-3 text-white" aria-hidden="true" />}
                        </button>
                      </th>
                    );
                  case "loadId":
                    return <PlainHeader key={c} label="Load" />;
                  case "shipper":
                    return <PlainHeader key={c} label="Shipper" />;
                  case "lane":
                    return <PlainHeader key={c} label="Lane" />;
                  case "carrier":
                    return <PlainHeader key={c} label="Carrier" />;
                  case "mode":
                    return <PlainHeader key={c} label="Mode" />;
                  case "status":
                    return <PlainHeader key={c} label="Status" />;
                  case "eta":
                    return (
                      <SortHeader
                        key={c}
                        label="ETA"
                        sortKey="eta"
                        active={sortKey === "eta"}
                        dir={sortDir}
                        align="left"
                        onSort={handleSort}
                      />
                    );
                  case "miles":
                    return (
                      <SortHeader
                        key={c}
                        label="Miles"
                        sortKey="miles"
                        active={sortKey === "miles"}
                        dir={sortDir}
                        align="right"
                        onSort={handleSort}
                      />
                    );
                  case "rate":
                    return (
                      <SortHeader
                        key={c}
                        label="Rate"
                        sortKey="rate"
                        active={sortKey === "rate"}
                        dir={sortDir}
                        align="right"
                        onSort={handleSort}
                      />
                    );
                  case "margin":
                    return (
                      <SortHeader
                        key={c}
                        label="Margin"
                        sortKey="margin"
                        active={sortKey === "margin"}
                        dir={sortDir}
                        align="right"
                        onSort={handleSort}
                      />
                    );
                  case "dispatcher":
                    return <PlainHeader key={c} label="Dispatcher" />;
                  default:
                    return null;
                }
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {isFiltering
              ? Array.from({ length: 6 }).map((_, i) => (
                  <tr key={`skeleton-${i}`}>
                    {cols.map((c) => (
                      <td key={c} className="px-3 py-3">
                        <div className="h-3 w-full max-w-24 animate-pulse rounded bg-zinc-100 motion-reduce:animate-none" />
                      </td>
                    ))}
                  </tr>
                ))
              : sorted.map((load) => {
                  const cellPad = density === "compact" ? "py-1.5" : "py-3";
                  const isSelected = selectedIds.has(load.id);
                  const isExpanded = expandedId === load.id;
                  const marginPct =
                    load.status === "Cancelled" ? null : ((load.rate - load.cost) / load.rate) * 100;
                  return (
                    <RowGroup
                      key={load.id}
                      load={load}
                      cols={cols}
                      cellPad={cellPad}
                      isSelected={isSelected}
                      isExpanded={isExpanded}
                      marginPct={marginPct}
                      onToggleSelect={() => toggleSelect(load.id)}
                      onToggleExpand={() => onToggleExpand(load.id)}
                    />
                  );
                })}
          </tbody>
        </table>
      </div>

      {/* Mobile fallback: a genuinely different layout, not a shrunk table. */}
      <div className="flex-1 space-y-2 overflow-y-auto p-3 md:hidden">
        {isFiltering
          ? Array.from({ length: 4 }).map((_, i) => (
              <div
                key={`m-skeleton-${i}`}
                className="h-24 animate-pulse rounded-xl bg-zinc-100 motion-reduce:animate-none"
              />
            ))
          : sorted.map((load) => {
              const isExpanded = expandedId === load.id;
              const isSelected = selectedIds.has(load.id);
              const marginPct =
                load.status === "Cancelled" ? null : ((load.rate - load.cost) / load.rate) * 100;
              return (
                <div
                  key={load.id}
                  id={`row-${load.id}`}
                  className={`rounded-xl border p-3 ${
                    isSelected ? "border-emerald-300 bg-emerald-50/40" : "border-zinc-200 bg-white"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <button
                      type="button"
                      onClick={() => toggleSelect(load.id)}
                      aria-label={isSelected ? `Deselect load ${load.id}` : `Select load ${load.id}`}
                      aria-pressed={isSelected}
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        isSelected ? "border-emerald-700 bg-emerald-700" : "border-zinc-300 bg-white"
                      } ${FOCUS_RING}`}
                    >
                      {isSelected && <Check className="h-3 w-3 text-white" aria-hidden="true" />}
                    </button>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13px] font-medium text-zinc-900">{load.id}</span>
                        <StatusBadge status={load.status} />
                      </div>
                      <p className="mt-0.5 block w-full truncate text-[12px] font-normal text-zinc-500">{load.shipper}</p>
                      <p className="mt-1.5 block w-full truncate text-[13px] font-normal text-zinc-700">
                        {load.origin} <span aria-hidden="true">→</span> {load.destination}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px]">
                        <span className="font-normal text-zinc-500">
                          ETA <span className="font-medium text-zinc-800">{load.etaLabel}</span>
                        </span>
                        <span className="font-normal text-zinc-500">
                          Rate{" "}
                          <span className="font-medium text-zinc-800 tabular-nums">
                            {currencyFmt.format(load.rate)}
                          </span>
                        </span>
                        {marginPct !== null && <MarginTag marginPct={marginPct} />}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleExpand(load.id)}
                      aria-expanded={isExpanded}
                      aria-label={isExpanded ? "Collapse details" : "Expand details"}
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded text-zinc-400 hover:bg-zinc-100 ${FOCUS_RING}`}
                    >
                      <ChevronDown
                        className={`h-4 w-4 transition-transform motion-reduce:transition-none ${isExpanded ? "rotate-180" : ""}`}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                  {isExpanded && <ExpandDetail load={load} />}
                </div>
              );
            })}
      </div>
    </section>
  );
}

function RowGroup({
  load,
  cols,
  cellPad,
  isSelected,
  isExpanded,
  marginPct,
  onToggleSelect,
  onToggleExpand,
}: {
  load: Load;
  cols: ColKey[];
  cellPad: string;
  isSelected: boolean;
  isExpanded: boolean;
  marginPct: number | null;
  onToggleSelect: () => void;
  onToggleExpand: () => void;
}) {
  const isCancelled = load.status === "Cancelled";
  return (
    <>
      <tr id={`row-${load.id}`} className={isSelected ? "bg-emerald-50/50" : "hover:bg-zinc-50"}>
        {cols.map((c) => {
          switch (c) {
            case "select":
              return (
                <td key={c} className={`px-3 ${cellPad} overflow-hidden`}>
                  <button
                    type="button"
                    onClick={onToggleSelect}
                    aria-label={isSelected ? `Deselect load ${load.id}` : `Select load ${load.id}`}
                    aria-pressed={isSelected}
                    className={`flex h-4 w-4 items-center justify-center rounded border ${
                      isSelected ? "border-emerald-700 bg-emerald-700" : "border-zinc-300 bg-white"
                    } ${FOCUS_RING}`}
                  >
                    {isSelected && <Check className="h-3 w-3 text-white" aria-hidden="true" />}
                  </button>
                </td>
              );
            case "loadId":
              return (
                <td key={c} className={`px-3 ${cellPad} overflow-hidden`}>
                  <button
                    type="button"
                    onClick={onToggleExpand}
                    aria-expanded={isExpanded}
                    aria-label={`${isExpanded ? "Collapse" : "Expand"} details for load ${load.id}`}
                    className={`flex min-w-0 max-w-full items-center gap-1 ${FOCUS_RING}`}
                  >
                    <ChevronRight
                      className={`h-3.5 w-3.5 shrink-0 text-zinc-400 transition-transform motion-reduce:transition-none ${
                        isExpanded ? "rotate-90" : ""
                      }`}
                      aria-hidden="true"
                    />
                    <span
                      className={`min-w-0 truncate block text-[13px] font-medium whitespace-nowrap ${
                        isCancelled ? "text-zinc-500 line-through" : "text-zinc-900"
                      }`}
                    >
                      {load.id}
                    </span>
                  </button>
                </td>
              );
            case "shipper":
              return (
                <td key={c} className={`px-3 ${cellPad} overflow-hidden`}>
                  <span className="block w-full min-w-0 truncate text-[13px] font-normal text-zinc-700">
                    {load.shipper}
                  </span>
                </td>
              );
            case "lane":
              return (
                <td key={c} className={`px-3 ${cellPad} overflow-hidden`}>
                  <span className="block w-full min-w-0 truncate text-[13px] font-normal text-zinc-700">
                    {load.origin} <span aria-hidden="true">→</span> {load.destination}
                  </span>
                </td>
              );
            case "carrier":
              return (
                <td key={c} className={`px-3 ${cellPad} overflow-hidden`}>
                  <span className="block w-full min-w-0 truncate text-[13px] font-normal text-zinc-700">
                    {load.carrier}
                  </span>
                </td>
              );
            case "mode":
              return (
                <td key={c} className={`px-3 ${cellPad} overflow-hidden`}>
                  <span className="inline-flex max-w-full items-center rounded-md bg-zinc-100 px-1.5 py-0.5 text-[11px] font-medium text-zinc-600">
                    <span className="truncate">{load.mode}</span>
                  </span>
                </td>
              );
            case "status":
              return (
                <td key={c} className={`px-3 ${cellPad} overflow-hidden`}>
                  <StatusBadge status={load.status} />
                </td>
              );
            case "eta":
              return (
                <td key={c} className={`px-3 ${cellPad} overflow-hidden whitespace-nowrap text-[13px] font-normal text-zinc-700`}>
                  {load.etaLabel}
                </td>
              );
            case "miles":
              return (
                <td key={c} className={`px-3 ${cellPad} overflow-hidden whitespace-nowrap text-right text-[13px] font-normal text-zinc-700 tabular-nums`}>
                  {numberFmt.format(load.miles)}
                </td>
              );
            case "rate":
              return (
                <td
                  key={c}
                  className={`px-3 ${cellPad} overflow-hidden whitespace-nowrap text-right text-[13px] font-medium tabular-nums ${
                    isCancelled ? "text-zinc-500 line-through" : "text-zinc-900"
                  }`}
                >
                  {currencyFmt.format(load.rate)}
                </td>
              );
            case "margin":
              return (
                <td key={c} className={`px-3 ${cellPad} overflow-hidden whitespace-nowrap text-right text-[13px]`}>
                  {marginPct === null ? (
                    <span className="inline-flex items-center justify-end gap-1 font-normal text-zinc-600">
                      n/a
                    </span>
                  ) : (
                    <MarginTag marginPct={marginPct} />
                  )}
                </td>
              );
            case "dispatcher":
              return (
                <td key={c} className={`px-3 ${cellPad} overflow-hidden`}>
                  <DispatcherAvatar id={load.dispatcher} />
                </td>
              );
            default:
              return null;
          }
        })}
      </tr>
      {isExpanded && (
        <tr>
          <td colSpan={cols.length} className="bg-zinc-50 px-6 py-4">
            <ExpandDetail load={load} />
          </td>
        </tr>
      )}
    </>
  );
}

function ExpandDetail({ load }: { load: Load }) {
  const marginDollars = load.status === "Cancelled" ? null : load.rate - load.cost;
  return (
    <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div>
        <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">Pickup</dt>
        <dd className="mt-0.5 text-[13px] font-normal text-zinc-800">{load.pickupLabel}</dd>
      </div>
      <div>
        <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">Commodity</dt>
        <dd className="mt-0.5 text-[13px] font-normal text-zinc-800">{load.commodity}</dd>
      </div>
      <div>
        <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">Equipment</dt>
        <dd className="mt-0.5 text-[13px] font-normal text-zinc-800">{load.equipment}</dd>
      </div>
      <div>
        <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">Weight</dt>
        <dd className="mt-0.5 text-[13px] font-normal text-zinc-800 tabular-nums">
          {numberFmt.format(load.weightLb)} lb
        </dd>
      </div>
      <div>
        <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">Carrier cost</dt>
        <dd className="mt-0.5 text-[13px] font-normal text-zinc-800 tabular-nums">
          {load.status === "Cancelled" ? "n/a" : currencyFmt.format(load.cost)}
        </dd>
      </div>
      <div>
        <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">Gross margin</dt>
        <dd className="mt-0.5 text-[13px] font-medium text-zinc-800 tabular-nums">
          {marginDollars === null ? "n/a" : currencyFmt.format(marginDollars)}
        </dd>
      </div>
      <div className="sm:col-span-3">
        <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">Dispatch note</dt>
        <dd className="mt-0.5 text-[13px] font-normal text-zinc-800">{load.notes}</dd>
      </div>
    </dl>
  );
}
