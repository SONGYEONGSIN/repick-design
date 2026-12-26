"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, X } from "lucide-react";
import { ProgressBar, WorkflowStatusBadge } from "./ui";
import { FOCUS_RING_INSET } from "./focus";
import {
  RUN_EVENTS,
  WORKFLOWS,
  WORKFLOW_STATUS_LABEL,
  formatRelativeMinutes,
  workflowById,
  type Workflow,
} from "./data";

type SortKey = "name" | "status" | "success" | "lastRun";
type SortDir = "asc" | "desc";

const SORT_LABEL: Record<SortKey, string> = { name: "workflow name", status: "status", success: "success rate", lastRun: "last run" };
const STATUS_RANK: Record<Workflow["status"], number> = { degraded: 0, active: 1, paused: 2 };

/**
 * Soonest finished run per workflow, derived from the run feed's own minutesAgo offsets rather
 * than a second hand-typed "lastRunMinutesAgo" field — so the two can never silently drift apart.
 * Workflows with no matching run (paused, never run today) fall back to a large sentinel so they
 * sort to the end of a "most recent first" ordering.
 */
function lastRunMinutesAgo(workflowId: string): number | null {
  const runs = RUN_EVENTS.filter((r) => r.workflowId === workflowId);
  if (runs.length === 0) return null;
  return Math.min(...runs.map((r) => r.minutesAgo));
}

/**
 * The workflow table's one external effect: clicking a workflow's name sets (or clears, on a
 * second click) the shared `activeFilterId` that the run feed below also reads. It never touches
 * the severity panel's period toggle and never reads or writes the pin/peek state the right
 * panel owns — this table's own search-free sort state is the only other thing that changes how
 * it renders.
 */
export function WorkflowTable({
  activeFilterId,
  onFilterChange,
}: {
  activeFilterId: string | null;
  onFilterChange: (id: string | null) => void;
}) {
  const [sortKey, setSortKey] = useState<SortKey>("success");
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const rows = useMemo(() => {
    const sorted = [...WORKFLOWS].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "name") cmp = a.name.localeCompare(b.name);
      else if (sortKey === "status") cmp = STATUS_RANK[a.status] - STATUS_RANK[b.status];
      else if (sortKey === "success") cmp = a.successRatePct - b.successRatePct;
      else {
        const la = lastRunMinutesAgo(a.id) ?? Infinity;
        const lb = lastRunMinutesAgo(b.id) ?? Infinity;
        cmp = la - lb;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
    return sorted;
  }, [sortKey, sortDir]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "name" ? "asc" : "desc");
    }
  }

  function ariaSortFor(key: SortKey): "ascending" | "descending" | "none" {
    if (sortKey !== key) return "none";
    return sortDir === "asc" ? "ascending" : "descending";
  }

  const activeFilterWorkflow = activeFilterId ? workflowById(activeFilterId) : undefined;

  return (
    <div className="flex min-w-0 flex-col gap-3">
      {activeFilterWorkflow && (
        <div className="flex min-w-0 items-center gap-2 rounded-md border border-blue-200 bg-blue-50 px-3 py-2">
          <span className="min-w-0 flex-1 truncate text-xs font-medium text-blue-700">
            Feed filtered to &ldquo;{activeFilterWorkflow.name}&rdquo;
          </span>
          <button
            type="button"
            onClick={() => onFilterChange(null)}
            className={`${FOCUS_RING_INSET} flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium text-blue-700 hover:bg-blue-100`}
          >
            <X aria-hidden="true" className="size-3.5" />
            Clear
          </button>
        </div>
      )}

      <div className="min-w-0 overflow-x-auto overflow-y-hidden rounded-xl border border-zinc-200">
        <table className="w-full min-w-[300px] table-fixed border-collapse text-sm">
          <caption className="px-3 py-2.5 text-left text-xs font-normal text-zinc-500">
            {WORKFLOWS.length} workflows, sorted by {SORT_LABEL[sortKey]} ({sortDir === "asc" ? "ascending" : "descending"}). Click a
            workflow to filter the run feed to it.
          </caption>
          <colgroup>
            <col className="w-[30%]" />
            <col className="w-[24%]" />
            <col className="w-[22%]" />
            <col className="w-[24%]" />
          </colgroup>
          <thead>
            <tr className="border-t border-zinc-200 bg-zinc-50 text-left">
              <th scope="col" aria-sort={ariaSortFor("name")} className="px-3 py-2.5 font-medium text-zinc-500">
                <SortButton label="Workflow" active={sortKey === "name"} dir={sortDir} onClick={() => toggleSort("name")} />
              </th>
              <th scope="col" aria-sort={ariaSortFor("status")} className="px-3 py-2.5 font-medium text-zinc-500">
                <SortButton label="Status" active={sortKey === "status"} dir={sortDir} onClick={() => toggleSort("status")} />
              </th>
              <th scope="col" aria-sort={ariaSortFor("success")} className="px-3 py-2.5 text-right font-medium text-zinc-500">
                <SortButton label="Rate" active={sortKey === "success"} dir={sortDir} onClick={() => toggleSort("success")} align="right" />
              </th>
              <th scope="col" aria-sort={ariaSortFor("lastRun")} className="px-3 py-2.5 text-right font-medium text-zinc-500">
                <SortButton label="Last run" active={sortKey === "lastRun"} dir={sortDir} onClick={() => toggleSort("lastRun")} align="right" />
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((w) => {
              const isFiltered = activeFilterId === w.id;
              const lastRun = lastRunMinutesAgo(w.id);
              return (
                <tr
                  key={w.id}
                  className={`border-t border-zinc-100 transition-colors motion-reduce:transition-none ${
                    isFiltered ? "bg-blue-50/70" : "hover:bg-zinc-50"
                  }`}
                >
                  <th scope="row" className="px-3 py-2.5 align-top font-medium text-zinc-900">
                    <button
                      type="button"
                      onClick={() => onFilterChange(isFiltered ? null : w.id)}
                      aria-pressed={isFiltered}
                      className={`${FOCUS_RING_INSET} block w-full rounded text-left hover:text-blue-700`}
                    >
                      <span className="line-clamp-2 block font-medium">{w.name}</span>
                      <span className="mt-0.5 block text-xs font-normal text-zinc-500">
                        {w.category} &middot; {w.trigger}
                      </span>
                    </button>
                  </th>
                  <td className="px-3 py-2.5 align-top">
                    <WorkflowStatusBadge status={w.status} label={WORKFLOW_STATUS_LABEL[w.status]} />
                  </td>
                  <td className="px-3 py-2.5 align-top text-right">
                    {w.runsToday > 0 ? (
                      <>
                        <span className="block tabular-nums font-medium text-zinc-900">{w.successRatePct}%</span>
                        <span className="mt-1 block">
                          <ProgressBar
                            value={w.successRatePct}
                            label={`${w.successRatePct}% success rate for ${w.name}`}
                            tone={w.successRatePct >= 95 ? "bg-emerald-500" : w.successRatePct >= 90 ? "bg-amber-500" : "bg-rose-500"}
                          />
                        </span>
                      </>
                    ) : (
                      <span className="text-xs font-normal text-zinc-500">No runs</span>
                    )}
                  </td>
                  <td className="px-3 py-2.5 align-top text-right">
                    <span className="block whitespace-nowrap tabular-nums font-medium text-zinc-900">
                      {lastRun === null ? "—" : formatRelativeMinutes(lastRun)}
                    </span>
                    <span className="mt-0.5 block text-xs font-normal tabular-nums text-zinc-500">{w.runsToday} runs today</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SortButton({
  label,
  active,
  dir,
  onClick,
  align = "left",
}: {
  label: string;
  active: boolean;
  dir: SortDir;
  onClick: () => void;
  align?: "left" | "right";
}) {
  const Icon = active ? (dir === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown;
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${FOCUS_RING_INSET} inline-flex items-center gap-1 rounded text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-500 hover:text-zinc-900 ${
        align === "right" ? "flex-row-reverse" : ""
      }`}
    >
      {label}
      <Icon aria-hidden="true" className={`size-3 shrink-0 ${active ? "text-blue-600" : "opacity-50"}`} />
    </button>
  );
}
