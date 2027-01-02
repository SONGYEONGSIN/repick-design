"use client";

import { useMemo, useState } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { BLOCKERS, BLOCKERS_TOTAL, COHORT_TOTAL, type BlockerId } from "../lib/data";
import { FOCUS_RING, MUTED, MOTION, round2 } from "../lib/theme";

type SortMode = "count" | "trend";

export function BlockersCard({
  pinnedBlockerId,
  onPin,
}: {
  pinnedBlockerId: BlockerId | null;
  onPin: (id: BlockerId | null) => void;
}) {
  // `sortMode` is local to this card — it only reorders these four rows and reads no state from
  // the feed or the funnel. `pinnedBlockerId`/`onPin` are the one piece of state this card hands
  // to its parent, and the parent only uses it to highlight (not filter) matching feed rows.
  const [sortMode, setSortMode] = useState<SortMode>("count");

  const rows = useMemo(() => {
    const list = [...BLOCKERS];
    list.sort((a, b) => (sortMode === "count" ? b.count - a.count : b.trendPct - a.trendPct));
    return list;
  }, [sortMode]);

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900">Top blockers this week</h2>
          <p className={`mt-0.5 text-xs font-normal ${MUTED}`}>
            <span className="font-medium tabular-nums text-zinc-700">{BLOCKERS_TOTAL}</span> of {COHORT_TOTAL} companies not yet retained
          </p>
        </div>
      </div>

      <div role="group" aria-label="Sort blockers" className="mt-3 inline-flex rounded-lg border border-zinc-200 bg-zinc-100 p-0.5 text-xs font-medium">
        <button
          type="button"
          onClick={() => setSortMode("count")}
          aria-pressed={sortMode === "count"}
          className={`rounded-md px-2.5 py-1 ${FOCUS_RING} ${sortMode === "count" ? "bg-white text-blue-700 shadow-sm" : "text-zinc-600 hover:text-zinc-900"}`}
        >
          Most affected
        </button>
        <button
          type="button"
          onClick={() => setSortMode("trend")}
          aria-pressed={sortMode === "trend"}
          className={`rounded-md px-2.5 py-1 ${FOCUS_RING} ${sortMode === "trend" ? "bg-white text-blue-700 shadow-sm" : "text-zinc-600 hover:text-zinc-900"}`}
        >
          Fastest growing
        </button>
      </div>

      <ol className="mt-3 flex flex-col gap-1">
        {rows.map((b, i) => {
          const isPinned = pinnedBlockerId === b.id;
          const shareOfTotal = round2((b.count / COHORT_TOTAL) * 100);
          const TrendIcon = b.trendPct >= 0 ? TrendingUp : TrendingDown;
          return (
            <li key={b.id}>
              <button
                type="button"
                onClick={() => onPin(isPinned ? null : b.id)}
                aria-pressed={isPinned}
                className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2.5 text-left ${MOTION} ${FOCUS_RING} ${
                  isPinned ? "bg-blue-50 ring-1 ring-inset ring-blue-200" : "hover:bg-zinc-50"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums ${
                    isPinned ? "bg-blue-600 text-white" : "bg-zinc-100 text-zinc-600"
                  }`}
                >
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className={`truncate text-sm font-medium ${isPinned ? "text-blue-800" : "text-zinc-900"}`}>{b.label}</span>
                    <span className="flex shrink-0 items-center gap-1 text-xs font-medium tabular-nums text-zinc-700">
                      <TrendIcon className={`h-3 w-3 ${b.trendPct >= 0 ? "text-zinc-700" : "text-zinc-500"}`} aria-hidden="true" />
                      {b.trendPct >= 0 ? "+" : ""}
                      {b.trendPct}%
                    </span>
                  </span>
                  <span className={`mt-0.5 block text-[11px] font-normal ${MUTED}`}>{b.stageHint}</span>
                  <span className="mt-1.5 flex items-center gap-2">
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-zinc-100">
                      <span className="block h-full rounded-full bg-blue-600" style={{ width: `${shareOfTotal}%` }} />
                    </span>
                    <span className="shrink-0 text-[11px] font-normal tabular-nums text-zinc-500">{b.count} cos</span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <p className={`mt-3 text-[11px] font-normal ${MUTED}`} aria-live="polite">
        {pinnedBlockerId ? "Pinned — matching events are highlighted in the feed." : "Select a blocker to highlight its events in the feed."}
      </p>
    </div>
  );
}
