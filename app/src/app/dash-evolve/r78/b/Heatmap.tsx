"use client";

import { useRef, useState } from "react";
import type { Cluster, Column, Metric, TimeRange } from "./data";
import { METRIC_LABEL } from "./data";
import { BUCKETS, FOCUS_RING, getBucket } from "./lib";

export interface Selection {
  clusterId: string | null;
  columnId: string | null;
}

/**
 * The dominant visualization: a (cluster × time) grid built from ARIA
 * `grid`/`row`/`gridcell` roles rather than a literal `<table>`, since every
 * cell is an independently focusable, clickable widget (the APG "grid of
 * widgets" pattern) rather than static tabular text. Roving tabindex
 * (`focusPos`) plus arrow-key handlers give full keyboard grid navigation;
 * every cell also stays a normal click target.
 *
 * Accessibility fallback for this Sev-C/D chart type (required, not
 * optional): every cell always renders its exact numeric value as text —
 * color intensity is never the only way to read it — and a live "crosshair"
 * readout above the grid restates the same value in full sentence form plus
 * the column's fleet average whenever a cell is hovered OR focused. The
 * `activePos` state driving that readout and the row/column header
 * highlight is intentionally local to this component and is read by NOTHING
 * outside it (not by the parent's drill-down selection) — hovering never
 * selects anything; only a click or Enter/Space (handled by the native
 * button `onClick`) calls up to the parent's `onSelectCell/Row/Column`.
 */
export function Heatmap({
  metric,
  timeRange,
  clusters,
  columns,
  matrix,
  selection,
  onSelectCell,
  onSelectRow,
  onSelectColumn,
}: {
  metric: Metric;
  timeRange: TimeRange;
  clusters: Cluster[];
  columns: Column[];
  matrix: number[][];
  selection: Selection;
  onSelectCell: (clusterId: string, columnId: string) => void;
  onSelectRow: (clusterId: string) => void;
  onSelectColumn: (columnId: string) => void;
}) {
  const [focusPos, setFocusPos] = useState({ row: 0, col: 0 });
  const [activePos, setActivePos] = useState<{ row: number; col: number } | null>(null);
  const cellRefs = useRef<(HTMLButtonElement | null)[][]>([]);

  function ensureRow(ri: number) {
    if (!cellRefs.current[ri]) cellRefs.current[ri] = [];
    return cellRefs.current[ri];
  }

  function moveFocus(ri: number, ci: number) {
    const clampedRi = Math.min(Math.max(ri, 0), clusters.length - 1);
    const clampedCi = Math.min(Math.max(ci, 0), columns.length - 1);
    setFocusPos({ row: clampedRi, col: clampedCi });
    cellRefs.current[clampedRi]?.[clampedCi]?.focus();
  }

  function handleCellKeyDown(event: React.KeyboardEvent, ri: number, ci: number) {
    switch (event.key) {
      case "ArrowRight":
        event.preventDefault();
        moveFocus(ri, ci + 1);
        break;
      case "ArrowLeft":
        event.preventDefault();
        moveFocus(ri, ci - 1);
        break;
      case "ArrowDown":
        event.preventDefault();
        moveFocus(ri + 1, ci);
        break;
      case "ArrowUp":
        event.preventDefault();
        moveFocus(ri - 1, ci);
        break;
      case "Home":
        event.preventDefault();
        moveFocus(ri, 0);
        break;
      case "End":
        event.preventDefault();
        moveFocus(ri, columns.length - 1);
        break;
      default:
        break;
    }
  }

  const columnAverages = columns.map((_, ci) => {
    const sum = matrix.reduce((acc, row) => acc + row[ci], 0);
    return Math.round((sum / matrix.length) * 10) / 10;
  });

  const active = activePos ? { cluster: clusters[activePos.row], column: columns[activePos.col], value: matrix[activePos.row][activePos.col], colAvg: columnAverages[activePos.col] } : null;

  const axisLabel = timeRange === "today" ? "hour of day" : "day of week";

  return (
    <div className="flex min-w-0 flex-col gap-3">
      {/* crosshair readout — numeric fallback #1, independent of cell color */}
      <div
        aria-live="polite"
        className="flex min-h-[2.75rem] min-w-0 items-center rounded-lg border border-white/10 bg-zinc-950 px-3.5 py-2 text-sm text-zinc-300"
      >
        {active ? (
          <p className="min-w-0 truncate">
            <span className="font-medium text-zinc-50">{active.cluster.label}</span>
            <span className="text-zinc-400"> · {active.column.label} · </span>
            <span className="font-medium tabular-nums text-amber-300">{active.value}%</span>
            <span className="text-zinc-400">
              {" "}
              {METRIC_LABEL[metric]} — fleet avg at this {timeRange === "today" ? "hour" : "day"}:{" "}
              <span className="tabular-nums text-zinc-200">{active.colAvg}%</span>
            </span>
          </p>
        ) : (
          <p className="truncate text-zinc-400">Hover or focus a cell for its exact value and fleet comparison.</p>
        )}
      </div>

      <div className="min-w-0 overflow-x-auto rounded-lg border border-white/10 bg-zinc-950">
        <div
          role="grid"
          aria-label={`${METRIC_LABEL[metric]} utilization by cluster and ${axisLabel}`}
          aria-rowcount={clusters.length + 1}
          aria-colcount={columns.length + 1}
          className="grid min-w-max"
          style={{ gridTemplateColumns: `8rem repeat(${columns.length}, minmax(1.85rem, 1fr))` }}
        >
          {/* header row */}
          <div role="row" className="contents">
            <div
              role="columnheader"
              className="sticky left-0 z-20 flex items-center border-b border-r border-white/10 bg-zinc-950 px-3 py-2 text-[11px] font-medium uppercase tracking-wide text-zinc-400"
            >
              Cluster
            </div>
            {columns.map((col, ci) => {
              const isCrosshair = activePos?.col === ci;
              return (
                <button
                  key={col.id}
                  type="button"
                  role="columnheader"
                  aria-selected={selection.columnId === col.id}
                  onClick={() => onSelectColumn(col.id)}
                  className={`${FOCUS_RING} relative flex h-9 items-center justify-center border-b border-white/10 text-[11px] font-medium tabular-nums motion-safe:transition-colors motion-safe:duration-150 ${
                    selection.columnId === col.id
                      ? "bg-amber-500/15 text-amber-200"
                      : isCrosshair
                        ? "bg-white/10 text-zinc-100"
                        : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
                  }`}
                >
                  {col.shortLabel}
                  <span className="sr-only"> {col.label}</span>
                </button>
              );
            })}
          </div>

          {/* data rows */}
          {clusters.map((cluster, ri) => {
            const isRowCrosshair = activePos?.row === ri;
            return (
            <div role="row" className="contents" key={cluster.id}>
              <button
                type="button"
                role="rowheader"
                aria-selected={selection.clusterId === cluster.id}
                onClick={() => onSelectRow(cluster.id)}
                className={`${FOCUS_RING} sticky left-0 z-10 flex min-w-0 flex-col items-start justify-center gap-0 border-b border-r border-white/10 bg-zinc-950 px-3 py-1.5 text-left motion-safe:transition-colors motion-safe:duration-150 ${
                  selection.clusterId === cluster.id ? "bg-amber-500/10" : isRowCrosshair ? "bg-white/10" : "hover:bg-white/5"
                }`}
              >
                <span className={`truncate text-xs font-medium ${selection.clusterId === cluster.id ? "text-amber-200" : "text-zinc-100"}`}>
                  {cluster.label}
                </span>
                <span className="w-full truncate text-[10px] font-normal text-zinc-400">{cluster.region}</span>
              </button>

              {columns.map((col, ci) => {
                const value = matrix[ri][ci];
                const bucket = getBucket(value);
                const isSelected = selection.clusterId === cluster.id && selection.columnId === col.id;
                return (
                  <button
                    key={col.id}
                    ref={(el) => {
                      ensureRow(ri)[ci] = el;
                    }}
                    type="button"
                    role="gridcell"
                    tabIndex={focusPos.row === ri && focusPos.col === ci ? 0 : -1}
                    aria-selected={isSelected}
                    aria-label={`${cluster.label}, ${col.label}, ${METRIC_LABEL[metric]} ${value}%, ${bucket.name}`}
                    onFocus={() => {
                      setFocusPos({ row: ri, col: ci });
                      setActivePos({ row: ri, col: ci });
                    }}
                    onMouseEnter={() => setActivePos({ row: ri, col: ci })}
                    onMouseLeave={() => setActivePos((p) => (p && document.activeElement === cellRefs.current[p.row]?.[p.col] ? p : null))}
                    onBlur={() => setActivePos((p) => (p && p.row === ri && p.col === ci ? null : p))}
                    onKeyDown={(e) => handleCellKeyDown(e, ri, ci)}
                    onClick={() => onSelectCell(cluster.id, col.id)}
                    className={`${FOCUS_RING} flex h-9 items-center justify-center border-b border-white/5 text-[11px] font-medium tabular-nums ${bucket.bg} ${bucket.text} ${
                      isSelected ? "shadow-[inset_0_0_0_2px_#fcd34d]" : ""
                    }`}
                  >
                    {value}
                  </button>
                );
              })}
            </div>
            );
          })}
        </div>
      </div>

      <Legend />
    </div>
  );
}

function Legend() {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-0.5">
      <span className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">Intensity</span>
      {BUCKETS.map((b, i) => {
        const next = BUCKETS[i + 1];
        const range = next ? `${b.min}–${next.min - 1}%` : `${b.min}%+`;
        return (
          <span key={b.name} className="flex items-center gap-1.5 text-[11px] text-zinc-300">
            <span aria-hidden="true" className={`h-2.5 w-2.5 rounded-sm ${b.swatch}`} />
            {b.shortName} <span className="tabular-nums text-zinc-400">{range}</span>
          </span>
        );
      })}
    </div>
  );
}
