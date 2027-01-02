import { CheckCircle2, XCircle, Loader2, SkipForward, Inbox } from "lucide-react";
import type { Run, StepStatus } from "../data";
import { formatDuration } from "../data";
import { WORKFLOW_ICONS } from "./icons";
import { StatusBadge } from "./StatusBadge";
import { Card, CardHeader, CardLabel } from "./Card";

const STEP_ICON: Record<StepStatus, typeof CheckCircle2> = {
  success: CheckCircle2,
  failed: XCircle,
  running: Loader2,
  skipped: SkipForward,
};
const STEP_COLOR: Record<StepStatus, string> = {
  success: "text-emerald-600",
  failed: "text-red-600",
  running: "text-blue-600",
  skipped: "text-zinc-400",
};

/**
 * The pinned detail inspector. It reacts ONLY to `run` — the run explicitly selected by click in
 * the feed — and intentionally ignores both the Workflow table's filter and the Severity panel's
 * period toggle, so clicking a row never recomputes either of those widgets. That non-sync is
 * deliberate: this inspector owns exactly one relationship (feed selection -> detail), not a
 * shared "selectedId" broadcast to every widget on the page.
 */
export function RunDetailInspector({ run }: { run: Run | null }) {
  if (!run) {
    return (
      <Card className="flex flex-1 flex-col items-center justify-center gap-2 px-4 py-10 text-center">
        <Inbox className="h-6 w-6 text-zinc-300" aria-hidden="true" />
        <p className="text-sm font-medium text-zinc-900">No run pinned</p>
        <p className="max-w-[220px] text-xs text-zinc-500">
          Click any row in the live feed to pin its full detail here.
        </p>
      </Card>
    );
  }

  const WorkflowIcon = WORKFLOW_ICONS[run.workflowIcon];

  return (
    <Card className="flex flex-1 flex-col">
      <CardHeader title="Run detail" description={run.startedAt} />
      <div className="flex-1 overflow-y-auto px-4 py-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <WorkflowIcon className="h-4 w-4 flex-shrink-0 text-zinc-500" aria-hidden="true" />
            <h3 className="truncate text-sm font-semibold text-zinc-900">{run.workflowName}</h3>
          </div>
          <StatusBadge status={run.status} />
        </div>
        <p className="mt-2 text-sm text-zinc-700">{run.impact}</p>

        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-zinc-100 pt-3">
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">Trigger</dt>
            <dd className="mt-0.5 text-sm capitalize text-zinc-900">{run.trigger}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">Actor</dt>
            <dd className="mt-0.5 truncate text-sm text-zinc-900">{run.actorName}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">Duration</dt>
            <dd className="mt-0.5 text-sm tabular-nums text-zinc-900">{formatDuration(run.durationMs)}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">Started</dt>
            <dd className="mt-0.5 text-sm tabular-nums text-zinc-900">{run.startedAt}</dd>
          </div>
        </dl>

        <div className="mt-4 border-t border-zinc-100 pt-3">
          <CardLabel>Steps</CardLabel>
          <ol className="mt-2 space-y-2">
            {run.steps.map((step, i) => {
              const Icon = STEP_ICON[step.status];
              return (
                <li key={step.name} className="flex items-center gap-2">
                  <Icon
                    className={`h-3.5 w-3.5 flex-shrink-0 ${STEP_COLOR[step.status]} ${
                      step.status === "running" ? "animate-spin motion-reduce:animate-none" : ""
                    }`}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1 truncate text-xs text-zinc-700">
                    {i + 1}. {step.name}
                  </span>
                  <span className="flex-shrink-0 text-xs tabular-nums text-zinc-500">
                    {step.status === "skipped" ? "—" : formatDuration(step.durationMs)}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-4 border-t border-zinc-100 pt-3">
          <CardLabel>Log</CardLabel>
          <p className="mt-2 rounded-md bg-zinc-50 px-2.5 py-2 font-mono text-[11px] leading-relaxed text-zinc-600">
            {run.logExcerpt}
          </p>
        </div>
      </div>
    </Card>
  );
}
