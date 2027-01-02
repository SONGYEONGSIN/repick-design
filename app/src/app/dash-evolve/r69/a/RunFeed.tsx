"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Pin, X } from "lucide-react";
import { Avatar, RunStatusBadge } from "./ui";
import { FOCUS_RING, FOCUS_RING_INSET } from "./focus";
import {
  RUN_EVENTS,
  RUN_STATUS_LABEL,
  clockTimeFor,
  formatDuration,
  formatRelativeMinutes,
  workflowById,
  type RunStatus,
} from "./data";

type StatusFilter = "all" | RunStatus;

const STATUS_FILTER_OPTIONS: Array<{ value: StatusFilter; label: string }> = [
  { value: "all", label: "All statuses" },
  { value: "success", label: "Success" },
  { value: "failed", label: "Failed" },
  { value: "running", label: "Running" },
  { value: "retrying", label: "Retrying" },
  { value: "queued", label: "Queued" },
];

/**
 * The dominant central run feed. Reads `workflowFilter` from outside (the workflow table and the
 * command palette both write it) but owns its own status filter and sort order entirely —
 * neither of those two is ever read by anything else on the page. `onPin` and `onPeek` are the
 * feed's two outward signals, kept strictly separate: pin only fires on a deliberate click,
 * peek only on hover or keyboard focus, and clearing one never clears the other.
 */
export function RunFeed({
  workflowFilterId,
  onClearWorkflowFilter,
  onPin,
  onPeek,
  onPeekClear,
  pinnedRunId,
}: {
  workflowFilterId: string | null;
  onClearWorkflowFilter: () => void;
  onPin: (id: string) => void;
  onPeek: (id: string) => void;
  onPeekClear: (id: string) => void;
  pinnedRunId: string;
}) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [newestFirst, setNewestFirst] = useState(true);
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);

  const rows = useMemo(() => {
    const filtered = RUN_EVENTS.filter((r) => {
      if (workflowFilterId && r.workflowId !== workflowFilterId) return false;
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      return true;
    });
    const sorted = [...filtered].sort((a, b) => (newestFirst ? a.minutesAgo - b.minutesAgo : b.minutesAgo - a.minutesAgo));
    return sorted;
  }, [workflowFilterId, statusFilter, newestFirst]);

  const activeWorkflowName = workflowFilterId ? workflowById(workflowFilterId)?.name : undefined;

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-3">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 id="run-feed-heading" className="text-sm font-medium text-zinc-900">Live run feed</h2>
          <p className="text-xs font-normal text-zinc-500">
            {rows.length} run{rows.length === 1 ? "" : "s"} shown{activeWorkflowName ? ` for ${activeWorkflowName}` : ""}.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <div className="relative">
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={statusMenuOpen}
              onClick={() => setStatusMenuOpen((v) => !v)}
              className={`${FOCUS_RING} flex h-9 items-center gap-1.5 whitespace-nowrap rounded-md border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-50`}
            >
              {STATUS_FILTER_OPTIONS.find((o) => o.value === statusFilter)?.label}
            </button>
            {statusMenuOpen && (
              <ul role="listbox" aria-label="Filter feed by status" className="absolute right-0 top-full z-20 mt-2 w-40 overflow-hidden rounded-md border border-zinc-200 bg-white shadow-lg">
                {STATUS_FILTER_OPTIONS.map((opt) => (
                  <li key={opt.value}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={opt.value === statusFilter}
                      onClick={() => {
                        setStatusFilter(opt.value);
                        setStatusMenuOpen(false);
                      }}
                      className={`${FOCUS_RING_INSET} flex w-full items-center px-3 py-2 text-left text-sm font-normal ${
                        opt.value === statusFilter ? "bg-blue-50 text-blue-700" : "text-zinc-700 hover:bg-zinc-100"
                      }`}
                    >
                      {opt.label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button
            type="button"
            onClick={() => setNewestFirst((v) => !v)}
            aria-label={newestFirst ? "Showing newest first — switch to oldest first" : "Showing oldest first — switch to newest first"}
            className={`${FOCUS_RING} flex h-9 items-center gap-1.5 whitespace-nowrap rounded-md border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 hover:bg-zinc-50`}
          >
            {newestFirst ? <ArrowDown aria-hidden="true" className="size-3.5" /> : <ArrowUp aria-hidden="true" className="size-3.5" />}
            {newestFirst ? "Newest first" : "Oldest first"}
          </button>
        </div>
      </div>

      {activeWorkflowName && (
        <div className="flex min-w-0 items-center gap-2 rounded-md border border-blue-200 bg-blue-50 px-3 py-2">
          <span className="min-w-0 flex-1 truncate text-xs font-medium text-blue-700">Filtered to &ldquo;{activeWorkflowName}&rdquo;</span>
          <button
            type="button"
            onClick={onClearWorkflowFilter}
            className={`${FOCUS_RING_INSET} flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium text-blue-700 hover:bg-blue-100`}
          >
            <X aria-hidden="true" className="size-3.5" />
            Clear
          </button>
        </div>
      )}

      <ul className="flex min-w-0 flex-col gap-2">
        {rows.length === 0 && (
          <li className="rounded-xl border border-dashed border-zinc-200 px-4 py-10 text-center text-sm font-normal text-zinc-500">
            No runs match the current filters.
          </li>
        )}
        {rows.map((run) => {
          const workflow = workflowById(run.workflowId);
          const isPinned = pinnedRunId === run.id;
          const isPerson = run.triggeredBy !== "System";
          return (
            <li
              key={run.id}
              onMouseEnter={() => onPeek(run.id)}
              onMouseLeave={() => onPeekClear(run.id)}
              className={`min-w-0 rounded-xl border px-3 py-3 transition-colors motion-reduce:transition-none sm:px-4 ${
                isPinned ? "border-blue-300 bg-blue-50/50" : "border-zinc-200 bg-white hover:bg-zinc-50"
              }`}
            >
              <div className="flex min-w-0 items-start gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                    <RunStatusBadge status={run.status} label={RUN_STATUS_LABEL[run.status]} />
                    <span className="min-w-0 truncate text-sm font-medium text-zinc-900">{workflow?.name ?? "Unknown workflow"}</span>
                    <span className="shrink-0 whitespace-nowrap text-xs font-normal tabular-nums text-zinc-500">
                      {clockTimeFor(run.minutesAgo)}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm font-normal text-zinc-600">{run.message}</p>
                  <div className="mt-1.5 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs font-normal text-zinc-500">
                    <span className="flex items-center gap-1.5">
                      {isPerson && <Avatar name={run.triggeredBy} size={16} />}
                      {run.triggeredBy}
                    </span>
                    <span className="whitespace-nowrap tabular-nums">{formatRelativeMinutes(run.minutesAgo)}</span>
                    <span className="whitespace-nowrap tabular-nums">{formatDuration(run.durationSec)}</span>
                    <span className="whitespace-nowrap tabular-nums">
                      {run.stepsCompleted}/{run.stepsTotal} steps
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onFocus={() => onPeek(run.id)}
                  onBlur={() => onPeekClear(run.id)}
                  onClick={() => onPin(run.id)}
                  aria-pressed={isPinned}
                  aria-label={isPinned ? `${run.id} is pinned in the run detail inspector` : `Pin ${workflow?.name ?? "this run"} in the run detail inspector`}
                  className={`${FOCUS_RING} flex h-9 shrink-0 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium ${
                    isPinned ? "border-blue-300 bg-blue-100 text-blue-700" : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-100"
                  }`}
                >
                  <Pin aria-hidden="true" className={`size-3.5 ${isPinned ? "fill-current" : ""}`} />
                  <span className="hidden sm:inline">{isPinned ? "Pinned" : "Pin"}</span>
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
