import { Star } from "lucide-react";
import { formatMinutes, pinnedSummary } from "./data";
import { Card, PriorityBadge } from "./ui";

/**
 * The second, independently-scoped reactive surface. This card never reads `selectedId` — it only
 * recomputes off `pinnedIds`, and only over the pinned subset, so starring a ticket to track it
 * updates a narrower aggregate here while clicking a row (plain selection) never touches this card
 * at all. Lives in the rail, outside the detail pane, on purpose: pin and select are two different
 * gestures with two different, separately-scoped blast radii.
 */
export function PinnedSummaryCard({ pinnedIds }: { pinnedIds: Set<string> }) {
  const summary = pinnedSummary(pinnedIds);

  return (
    <Card className="shrink-0">
      <div className="flex items-center gap-1.5">
        <Star className="h-3.5 w-3.5 shrink-0 text-emerald-400" aria-hidden="true" />
        <h2 className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">Pinned</h2>
      </div>

      {summary === null ? (
        <p className="mt-2 text-[12px] font-normal text-zinc-400">
          Star a ticket to track it here, separately from what&rsquo;s selected.
        </p>
      ) : (
        <dl className="mt-2.5 grid grid-cols-3 gap-2">
          <div>
            <dt className="text-[11px] font-normal text-zinc-400">Pinned</dt>
            <dd className="text-[15px] font-semibold tabular-nums text-zinc-50">{summary.count}</dd>
          </div>
          <div>
            <dt className="text-[11px] font-normal text-zinc-400">Avg. 1st reply</dt>
            <dd className="text-[15px] font-semibold tabular-nums text-zinc-50">
              {formatMinutes(summary.avgFirstResponseMinutes)}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-normal text-zinc-400">Breaches</dt>
            <dd
              className={`text-[15px] font-semibold tabular-nums ${
                summary.breachCount > 0 ? "text-rose-400" : "text-zinc-50"
              }`}
            >
              {summary.breachCount}
            </dd>
          </div>
          <div className="col-span-3 flex items-center gap-1.5 pt-0.5">
            <dt className="text-[11px] font-normal text-zinc-400">Highest priority</dt>
            <dd>
              <PriorityBadge priority={summary.topPriority} />
            </dd>
          </div>
        </dl>
      )}
    </Card>
  );
}
