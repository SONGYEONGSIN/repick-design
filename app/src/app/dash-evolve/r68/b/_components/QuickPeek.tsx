import { Eye } from "lucide-react";
import type { Run } from "../data";
import { formatDuration } from "../data";
import { StatusBadge } from "./StatusBadge";
import { Card, CardLabel } from "./Card";

/**
 * Ephemeral hover/focus preview. It holds no state of its own — the parent passes whichever run
 * is currently hovered or keyboard-focused in the feed, which resets to `null` the instant the
 * pointer or focus leaves. Nothing here is persisted, and this is the ONLY widget this transient
 * state reaches: it never touches the pinned Run Detail panel below it or either left panel.
 */
export function QuickPeek({ run }: { run: Run | null }) {
  return (
    <Card className="min-h-[92px]">
      <div className="flex items-center gap-1.5 border-b border-zinc-100 px-4 py-2.5">
        <Eye className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
        <CardLabel>Quick peek</CardLabel>
        <span className="text-[11px] text-zinc-500">· hover or focus a run</span>
      </div>
      {run ? (
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-zinc-900">{run.workflowName}</p>
            <p className="truncate text-xs text-zinc-500">{run.actorName} · {run.relativeTime}</p>
          </div>
          <div className="flex flex-shrink-0 flex-col items-end gap-1">
            <StatusBadge status={run.status} size="sm" />
            <span className="text-xs font-medium tabular-nums text-zinc-600">
              {formatDuration(run.durationMs)}
            </span>
          </div>
        </div>
      ) : (
        <div className="px-4 py-3 text-xs text-zinc-500">Nothing in view right now.</div>
      )}
    </Card>
  );
}
