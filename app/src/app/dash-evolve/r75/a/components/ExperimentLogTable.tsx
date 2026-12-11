'use client';

import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useMemo, useState } from "react";
import type { ExperimentData, ExperimentStatus } from "../lib/data";
import { computeDelta, compactFormatter, formatFixedDate, signed, statusRank } from "../lib/data";
import StatusBadge from "./Badge";

type SortKey = "name" | "status" | "visitors" | "lift" | "updated";
type SortDir = "asc" | "desc";

type FilterValue = "all" | ExperimentStatus;

const FILTERS: { value: FilterValue; label: string }[] = [
  { value: "all", label: "All" },
  { value: "running", label: "Running" },
  { value: "needs-review", label: "Needs review" },
  { value: "concluded", label: "Concluded" },
];

const COLUMNS: { key: SortKey; label: string; align: "left" | "right" }[] = [
  { key: "name", label: "Experiment", align: "left" },
  { key: "status", label: "Status", align: "left" },
  { key: "visitors", label: "Visitors", align: "right" },
  { key: "lift", label: "Conv. rate lift", align: "right" },
  { key: "updated", label: "Last updated", align: "right" },
];

type Props = {
  experiments: ExperimentData[];
  spotlightId: string;
  onSelectSpotlight: (id: string) => void;
};

/**
 * The page's real sort/filter table and its ONE wide horizontally-scrolling container (no other
 * element on the page uses overflow-x-auto). table-fixed + percentage colgroup widths, generously
 * budgeted for per-cell padding, keep it readable at desktop widths without ever needing to
 * scroll there; the scroller only engages as a safety net on very narrow viewports.
 *
 * Clicking a row's name button sets `spotlightId` — a selection whose ENTIRE effect is scoped to
 * the Spotlight card above (see page.tsx). It never recomputes the comparison panes, the shared
 * comparison-target selector, or any per-pane chart/metric state.
 */
export default function ExperimentLogTable({ experiments, spotlightId, onSelectSpotlight }: Props) {
  const [filter, setFilter] = useState<FilterValue>("all");
  const [sortKey, setSortKey] = useState<SortKey>("updated");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const filtered = useMemo(() => (filter === "all" ? experiments : experiments.filter((e) => e.meta.status === filter)), [experiments, filter]);

  const rows = useMemo(() => {
    const withDelta = filtered.map((e) => ({ exp: e, delta: computeDelta(e) }));
    const dir = sortDir === "asc" ? 1 : -1;
    return withDelta.sort((a, b) => {
      switch (sortKey) {
        case "name":
          return a.exp.meta.name.localeCompare(b.exp.meta.name) * dir;
        case "status":
          return (statusRank(a.exp.meta.status) - statusRank(b.exp.meta.status)) * dir;
        case "visitors":
          return (a.exp.treatment.totalVisitors - b.exp.treatment.totalVisitors) * dir;
        case "lift":
          return (a.delta.ratePct - b.delta.ratePct) * dir;
        case "updated":
          return a.exp.meta.lastUpdated.localeCompare(b.exp.meta.lastUpdated) * dir;
        default:
          return 0;
      }
    });
  }, [filtered, sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (key === sortKey) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  function ariaSortFor(key: SortKey): "ascending" | "descending" | "none" {
    if (key !== sortKey) return "none";
    return sortDir === "asc" ? "ascending" : "descending";
  }

  return (
    <div className="min-w-0 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-bold text-zinc-900">Experiment log</h2>
          <p className="text-xs font-normal text-zinc-500">
            Showing {rows.length} of {experiments.length} experiments
          </p>
        </div>
        <div role="radiogroup" aria-label="Filter experiments by status" className="flex flex-wrap items-center gap-1 rounded-full bg-zinc-100 p-0.5">
          {FILTERS.map((f) => {
            const active = f.value === filter;
            return (
              <button
                key={f.value}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => setFilter(f.value)}
                className={`rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-indigo-600 ${
                  active ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] table-fixed border-collapse text-sm">
          <caption className="sr-only">All experiments with status, visitor volume, conversion-rate lift and last-updated date</caption>
          <colgroup>
            <col style={{ width: "34%" }} />
            <col style={{ width: "16%" }} />
            <col style={{ width: "16%" }} />
            <col style={{ width: "16%" }} />
            <col style={{ width: "18%" }} />
          </colgroup>
          <thead>
            <tr className="border-b border-zinc-200 text-xs text-zinc-500">
              {COLUMNS.map((col) => {
                const active = col.key === sortKey;
                const SortIcon = active ? (sortDir === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown;
                return (
                  <th key={col.key} scope="col" aria-sort={ariaSortFor(col.key)} className={`box-border py-2 ${col.align === "right" ? "pl-2 text-right" : "pr-2 text-left"}`}>
                    <button
                      type="button"
                      onClick={() => toggleSort(col.key)}
                      className={`inline-flex items-center gap-1 rounded-sm font-medium hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 ${
                        col.align === "right" ? "flex-row-reverse" : ""
                      } ${active ? "text-zinc-900" : "text-zinc-500"}`}
                    >
                      {col.label}
                      <SortIcon className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ exp, delta }) => {
              const isSpotlit = exp.meta.id === spotlightId;
              const lift = delta.ratePct;
              const liftClass = lift > 0.05 ? "text-emerald-700" : lift < -0.05 ? "text-rose-700" : "text-zinc-600";
              return (
                <tr key={exp.meta.id} className={`border-b border-zinc-100 last:border-0 ${isSpotlit ? "bg-indigo-50/60" : "hover:bg-zinc-50"}`}>
                  <th scope="row" className="box-border py-2 pr-2 text-left font-normal">
                    {/* The decorative initials badge sits OUTSIDE the button (aria-hidden is safe
                        here because it is not part of any interactive element's accessible name).
                        The button itself wraps only the name + owner text, both of which stay in
                        the accessible tree, so its computed name exactly matches what's visible —
                        no label-content-name-mismatch risk, unlike putting the initials inside it. */}
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-[10px] font-bold text-zinc-700" aria-hidden="true">
                        {exp.meta.ownerInitials}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectSpotlight(exp.meta.id)}
                        aria-pressed={isSpotlit}
                        className="min-w-0 flex-1 rounded-md text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                      >
                        <span className="block w-full truncate text-xs font-bold text-zinc-900">{exp.meta.name}</span>
                        {/* zinc-600, not zinc-500: this row can sit on the tinted indigo-50/60
                            spotlight background, which needs the higher muted-surface floor. */}
                        <span className="block w-full truncate text-xs font-normal text-zinc-600">{exp.meta.owner}</span>
                      </button>
                    </div>
                  </th>
                  <td className="box-border py-2 pr-2 text-left">
                    <StatusBadge status={exp.meta.status} />
                  </td>
                  <td className="box-border whitespace-nowrap py-2 pl-2 text-right tabular-nums text-zinc-700">
                    {compactFormatter.format(exp.treatment.totalVisitors)}
                  </td>
                  <td className={`box-border whitespace-nowrap py-2 pl-2 text-right text-xs font-bold tabular-nums ${liftClass}`}>{signed(lift, 1)}%</td>
                  <td className="box-border whitespace-nowrap py-2 pl-2 text-right tabular-nums text-zinc-600">{formatFixedDate(exp.meta.lastUpdated)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
