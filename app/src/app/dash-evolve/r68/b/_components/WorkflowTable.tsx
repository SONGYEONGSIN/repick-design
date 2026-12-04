"use client";

import { useState } from "react";
import { ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";
import { WORKFLOWS, formatNumber, type Workflow } from "../data";
import { WORKFLOW_ICONS } from "./icons";
import { Card, CardHeader } from "./Card";

type SortKey = "name" | "total" | "failed" | "successRate";
type SortDir = "asc" | "desc";

function total(w: Workflow) {
  return w.succeeded + w.failed + w.retrying + w.skipped;
}
function successRate(w: Workflow) {
  const t = total(w);
  return t === 0 ? 0 : w.succeeded / t;
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

function SortButton({
  label,
  isActive,
  sortDir,
  onToggle,
}: {
  label: string;
  isActive: boolean;
  sortDir: SortDir;
  onToggle: () => void;
}) {
  const Icon = !isActive ? ArrowUpDown : sortDir === "asc" ? ArrowUp : ArrowDown;
  return (
    <button
      type="button"
      onClick={onToggle}
      className="inline-flex min-h-6 min-w-6 items-center gap-1 rounded p-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
    >
      <span className="min-w-0 truncate">{label}</span>
      <Icon className={`h-3 w-3 flex-shrink-0 ${isActive ? "text-blue-600" : "text-zinc-400"}`} aria-hidden="true" />
    </button>
  );
}

function MiniTrend({ values }: { values: number[] }) {
  const w = 20;
  const h = 14;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = Math.max(max - min, 1);
  const step = w / (values.length - 1);
  const path = values
    .map((v, i) => {
      const x = round2(i * step);
      const y = round2(h - ((v - min) / span) * h);
      return `${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="h-[14px] w-[20px] flex-shrink-0" aria-hidden="true">
      <path d={path} fill="none" stroke="#93C5FD" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * A real sortable data table (aria-sort, table-fixed + colgroup — never a horizontal scrollbar).
 * Clicking a row sets `activeWorkflowId`, a filter that this component owns and lifts up to
 * narrow the central feed. This is a distinct state axis from the feed's own pin/hover selection:
 * filtering which rows the feed shows is not the same as which single run is inspected.
 */
export function WorkflowTable({
  activeWorkflowId,
  onSelectWorkflow,
}: {
  activeWorkflowId: string | null;
  onSelectWorkflow: (id: string | null) => void;
}) {
  const [sortKey, setSortKey] = useState<SortKey>("total");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("desc");
    }
  }

  const sorted = [...WORKFLOWS].sort((a, b) => {
    let cmp = 0;
    if (sortKey === "name") cmp = a.name.localeCompare(b.name);
    else if (sortKey === "total") cmp = total(a) - total(b);
    else if (sortKey === "failed") cmp = a.failed - b.failed;
    else if (sortKey === "successRate") cmp = successRate(a) - successRate(b);
    return sortDir === "asc" ? cmp : -cmp;
  });

  function ariaSortFor(key: SortKey): "ascending" | "descending" | "none" {
    if (sortKey !== key) return "none";
    return sortDir === "asc" ? "ascending" : "descending";
  }

  return (
    <Card>
      <CardHeader
        title="Workflows"
        description="Last 7 days · click a row to filter the feed"
        action={
          activeWorkflowId ? (
            <button
              type="button"
              onClick={() => onSelectWorkflow(null)}
              className="flex h-[44px] items-center rounded-md px-2 text-xs font-medium text-blue-600 hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Clear filter
            </button>
          ) : null
        }
      />
      <div className="px-2 py-2">
        <table className="w-full table-fixed border-collapse text-xs">
          <colgroup>
            <col style={{ width: "32%" }} />
            <col style={{ width: "16%" }} />
            <col style={{ width: "16%" }} />
            <col style={{ width: "13%" }} />
            <col style={{ width: "23%" }} />
          </colgroup>
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wide text-zinc-500">
              <th scope="col" className="px-2 py-1.5 font-semibold" aria-sort={ariaSortFor("name")}>
                <SortButton label="Name" isActive={sortKey === "name"} sortDir={sortDir} onToggle={() => toggleSort("name")} />
              </th>
              <th scope="col" className="px-2 py-1.5 text-right font-semibold" aria-sort={ariaSortFor("successRate")}>
                <span className="flex min-w-0 justify-end">
                  <SortButton label="Success" isActive={sortKey === "successRate"} sortDir={sortDir} onToggle={() => toggleSort("successRate")} />
                </span>
              </th>
              <th scope="col" className="px-2 py-1.5 text-right font-semibold" aria-sort={ariaSortFor("failed")}>
                <span className="flex min-w-0 justify-end">
                  <SortButton label="Failed" isActive={sortKey === "failed"} sortDir={sortDir} onToggle={() => toggleSort("failed")} />
                </span>
              </th>
              <th scope="col" className="px-2 py-1.5 text-right font-semibold" aria-sort={ariaSortFor("total")}>
                <span className="flex min-w-0 justify-end">
                  <SortButton label="Total" isActive={sortKey === "total"} sortDir={sortDir} onToggle={() => toggleSort("total")} />
                </span>
              </th>
              <th scope="col" className="px-2 py-1.5 text-right font-semibold">
                Trend
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((w) => {
              const Icon = WORKFLOW_ICONS[w.icon];
              const isActive = activeWorkflowId === w.id;
              const rate = successRate(w);
              return (
                <tr
                  key={w.id}
                  onClick={() => onSelectWorkflow(isActive ? null : w.id)}
                  aria-selected={isActive}
                  className={`cursor-pointer border-t border-zinc-100 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-600 ${
                    isActive ? "bg-blue-50" : "hover:bg-zinc-50"
                  }`}
                  tabIndex={0}
                  role="row"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") onSelectWorkflow(isActive ? null : w.id);
                  }}
                >
                  <td className="px-2 py-1.5">
                    <div className="flex min-w-0 items-center gap-1.5">
                      <Icon className="h-3.5 w-3.5 flex-shrink-0 text-zinc-500" aria-hidden="true" />
                      <span className="truncate font-medium text-zinc-900">{w.name}</span>
                    </div>
                  </td>
                  <td className="px-2 py-1.5 text-right tabular-nums text-zinc-700">
                    {(rate * 100).toFixed(0)}%
                  </td>
                  <td className="px-2 py-1.5 text-right tabular-nums text-zinc-700">
                    {formatNumber(w.failed)}
                  </td>
                  <td className="px-2 py-1.5 text-right tabular-nums font-medium text-zinc-900">
                    {formatNumber(total(w))}
                  </td>
                  <td className="px-2 py-1.5 text-right">
                    <div className="flex min-w-0 justify-end overflow-hidden">
                      <MiniTrend values={w.trend} />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
