"use client";

import { Eye, Pin as PinIcon, RotateCw } from "lucide-react";
import { Avatar, RunStatusBadge } from "./ui";
import { RUN_STATUS_LABEL, clockTimeFor, formatDuration, formatRelativeMinutes, runById, workflowById } from "./data";

/**
 * The right-panel pin + hover detail split. `pinnedRunId` only ever changes from a click on a
 * feed row's Pin button (or a command-palette-adjacent action) and persists until the next click
 * — the workflow table's filter and the severity panel's period toggle never touch it. `peekId`
 * is the opposite: it is set by hover/focus alone, clears the instant the pointer or focus
 * leaves, and is never written by a click. Two independent cards, two independent lifetimes.
 */
export function RunDetailPanel({ pinnedRunId, peekId }: { pinnedRunId: string; peekId: string | null }) {
  return (
    <div className="flex min-w-0 flex-col gap-5">
      <PinnedRunCard runId={pinnedRunId} />
      <QuickPeekCard runId={peekId} />
    </div>
  );
}

function PinnedRunCard({ runId }: { runId: string }) {
  const run = runById(runId);
  const workflow = run ? workflowById(run.workflowId) : undefined;

  return (
    <div aria-live="polite" className="min-w-0">
      <h2 className="flex items-center gap-1.5 text-sm font-medium text-zinc-900">
        <PinIcon aria-hidden="true" className="size-3.5 shrink-0 fill-current text-blue-600" />
        Run detail
      </h2>
      {!run || !workflow ? (
        <p className="mt-2 text-sm font-normal text-zinc-500">Click the pin button on any feed run to inspect it here.</p>
      ) : (
        <div className="mt-3 flex min-w-0 flex-col gap-3">
          <div className="min-w-0">
            <p className="line-clamp-2 text-sm font-medium text-zinc-900">{workflow.name}</p>
            <p className="mt-0.5 text-xs font-normal text-zinc-500">
              {workflow.category} &middot; {workflow.trigger}
            </p>
          </div>

          <RunStatusBadge status={run.status} label={RUN_STATUS_LABEL[run.status]} />

          <p className="text-sm font-normal text-zinc-700">{run.message}</p>

          <dl className="grid grid-cols-2 gap-x-3 gap-y-2 rounded-lg border border-zinc-100 bg-zinc-50 p-3">
            <div className="min-w-0">
              <dt className="text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-500">Started</dt>
              <dd className="mt-0.5 truncate text-sm font-normal tabular-nums text-zinc-900">
                {clockTimeFor(run.minutesAgo)} &middot; {formatRelativeMinutes(run.minutesAgo)}
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-500">Duration</dt>
              <dd className="mt-0.5 truncate text-sm font-normal tabular-nums text-zinc-900">{formatDuration(run.durationSec)}</dd>
            </div>
            <div className="min-w-0">
              <dt className="text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-500">Steps</dt>
              <dd className="mt-0.5 truncate text-sm font-normal tabular-nums text-zinc-900">
                {run.stepsCompleted} / {run.stepsTotal} completed
              </dd>
            </div>
            <div className="min-w-0">
              <dt className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-500">
                <RotateCw aria-hidden="true" className="size-3 shrink-0" />
                Retries
              </dt>
              <dd className="mt-0.5 truncate text-sm font-normal tabular-nums text-zinc-900">{run.retryCount}</dd>
            </div>
          </dl>

          <div className="flex items-center gap-2 text-xs font-normal text-zinc-500">
            {run.triggeredBy !== "System" && <Avatar name={run.triggeredBy} size={18} />}
            Triggered by {run.triggeredBy}
          </div>
        </div>
      )}
    </div>
  );
}

function QuickPeekCard({ runId }: { runId: string | null }) {
  const run = runId ? runById(runId) : undefined;
  const workflow = run ? workflowById(run.workflowId) : undefined;

  return (
    <div className="min-w-0 border-t border-zinc-100 pt-4">
      <h2 className="flex items-center gap-1.5 text-sm font-medium text-zinc-900">
        <Eye aria-hidden="true" className="size-3.5 shrink-0 text-zinc-400" />
        Quick peek
      </h2>
      {!run || !workflow ? (
        <p className="mt-2 text-sm font-normal text-zinc-500">Hover or tab to a run in the feed to preview it here.</p>
      ) : (
        <div className="mt-2 flex min-w-0 flex-col gap-1.5">
          <p className="truncate text-sm font-medium text-zinc-900">{workflow.name}</p>
          <div className="flex items-center gap-2">
            <RunStatusBadge status={run.status} label={RUN_STATUS_LABEL[run.status]} />
            <span className="text-xs font-normal tabular-nums text-zinc-500">
              {run.stepsCompleted}/{run.stepsTotal} steps &middot; {formatDuration(run.durationSec)}
            </span>
          </div>
          <p className="line-clamp-2 text-xs font-normal text-zinc-500">{run.message}</p>
        </div>
      )}
    </div>
  );
}
