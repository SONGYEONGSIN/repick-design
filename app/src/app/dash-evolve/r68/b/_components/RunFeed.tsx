"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowDownUp, Zap, Webhook, Hand, Pin } from "lucide-react";
import type { Run, RunStatus } from "../data";
import { formatDuration } from "../data";
import { WORKFLOW_ICONS } from "./icons";
import { StatusBadge } from "./StatusBadge";
import { Card, CardHeader } from "./Card";

const STATUS_FILTERS: { key: RunStatus | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "succeeded", label: "Succeeded" },
  { key: "failed", label: "Failed" },
  { key: "retrying", label: "Retrying" },
  { key: "skipped", label: "Skipped" },
];

const TRIGGER_ICON = { schedule: Zap, webhook: Webhook, manual: Hand } as const;

export function RunFeed({
  runs,
  activeWorkflowName,
  pinnedRunId,
  onPin,
  onHover,
}: {
  runs: Run[];
  activeWorkflowName: string | null;
  pinnedRunId: string | null;
  onPin: (id: string | null) => void;
  onHover: (id: string | null) => void;
}) {
  const [statusFilter, setStatusFilter] = useState<RunStatus | "all">("all");
  const [sortNewestFirst, setSortNewestFirst] = useState(true);

  const filtered = runs.filter((r) => statusFilter === "all" || r.status === statusFilter);
  const visible = sortNewestFirst ? filtered : [...filtered].reverse();

  return (
    <Card className="flex h-full flex-col">
      <CardHeader
        title="Live run feed"
        description={
          activeWorkflowName
            ? `Filtered to ${activeWorkflowName} · ${visible.length} event${visible.length === 1 ? "" : "s"}`
            : `All workflows · ${visible.length} event${visible.length === 1 ? "" : "s"}`
        }
        action={
          <button
            type="button"
            onClick={() => setSortNewestFirst((v) => !v)}
            className="flex h-[44px] items-center gap-1.5 rounded-md border border-zinc-200 px-3 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <ArrowDownUp className="h-3.5 w-3.5" aria-hidden="true" />
            {sortNewestFirst ? "Newest first" : "Oldest first"}
          </button>
        }
      />
      <div className="flex flex-wrap gap-1 border-b border-zinc-100 px-4 py-2.5">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setStatusFilter(f.key)}
            aria-pressed={statusFilter === f.key}
            className={`h-[28px] rounded-full px-2.5 text-xs font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
              statusFilter === f.key
                ? "bg-blue-600 text-white"
                : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
      <ul className="min-h-0 flex-1 divide-y divide-zinc-100 overflow-y-auto">
        {visible.length === 0 ? (
          <li className="px-4 py-10 text-center text-sm text-zinc-500">
            No runs match this filter.
          </li>
        ) : (
          visible.map((run) => {
            const WorkflowIcon = WORKFLOW_ICONS[run.workflowIcon];
            const TriggerIcon = TRIGGER_ICON[run.trigger];
            const isPinned = pinnedRunId === run.id;
            return (
              <li key={run.id}>
                <div
                  role="button"
                  tabIndex={0}
                  aria-pressed={isPinned}
                  onClick={() => onPin(isPinned ? null : run.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onPin(isPinned ? null : run.id);
                    }
                  }}
                  onMouseEnter={() => onHover(run.id)}
                  onMouseLeave={() => onHover(null)}
                  onFocus={() => onHover(run.id)}
                  onBlur={() => onHover(null)}
                  className={`grid min-w-0 cursor-pointer grid-cols-12 items-center gap-2 px-4 py-2.5 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-600 ${
                    isPinned ? "bg-blue-50" : "hover:bg-zinc-50"
                  }`}
                >
                  <div className="col-span-12 flex min-w-0 items-center gap-2 sm:col-span-4">
                    {isPinned ? (
                      <Pin className="h-3.5 w-3.5 flex-shrink-0 text-blue-600" aria-hidden="true" />
                    ) : (
                      <WorkflowIcon className="h-3.5 w-3.5 flex-shrink-0 text-zinc-400" aria-hidden="true" />
                    )}
                    <span className="truncate text-sm font-medium text-zinc-900">{run.workflowName}</span>
                  </div>
                  <div className="col-span-6 min-w-0 sm:col-span-3">
                    <StatusBadge status={run.status} size="sm" />
                  </div>
                  <div className="col-span-6 flex min-w-0 items-center gap-1.5 sm:col-span-3">
                    {run.actorAvatar ? (
                      <Image
                        src={run.actorAvatar}
                        alt={run.actorName}
                        width={18}
                        height={18}
                        className="h-[18px] w-[18px] flex-shrink-0 rounded-full object-cover"
                      />
                    ) : (
                      <TriggerIcon className="h-3.5 w-3.5 flex-shrink-0 text-zinc-400" aria-hidden="true" />
                    )}
                    <span className="truncate text-xs text-zinc-500">{run.actorName}</span>
                  </div>
                  <div className="col-span-12 flex items-baseline justify-between gap-2 sm:col-span-2 sm:flex-col sm:items-end sm:justify-center">
                    <span className="truncate text-xs text-zinc-500">{run.relativeTime}</span>
                    <span className="flex-shrink-0 text-right text-xs font-medium tabular-nums text-zinc-700">
                      {formatDuration(run.durationMs)}
                    </span>
                  </div>
                  <div className="col-span-12 min-w-0 truncate text-xs text-zinc-500">
                    {run.impact}
                  </div>
                </div>
              </li>
            );
          })
        )}
      </ul>
    </Card>
  );
}
