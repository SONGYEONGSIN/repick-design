"use client";

import {
  STAGE_ORDER,
  STAGE_LABEL,
  CHANNEL_ORDER,
  CHANNEL_LABEL,
  CHANNEL_WEIGHT,
  apportion,
  formatCount,
  formatPct,
  type StageKey,
} from "./data";

interface BreakdownPanelProps {
  totals: number[];
  focusedStage: StageKey;
}

/** Persistent, click-driven detail for whichever funnel stage is focused. This panel never reacts
 *  to table hover or the pinned-cohort selection — it only ever changes when a funnel stage is
 *  clicked, so it stays an independently-scoped selection from the table's own local state. */
export function BreakdownPanel({ totals, focusedStage }: BreakdownPanelProps) {
  const stageIndex = STAGE_ORDER.indexOf(focusedStage);
  const stageCount = totals[stageIndex];
  const split = apportion(stageCount, CHANNEL_WEIGHT);
  const rows = [...CHANNEL_ORDER]
    .map((c) => ({ channel: c, count: split[c] }))
    .sort((a, b) => b.count - a.count);
  const maxCount = rows[0]?.count || 1;
  const sum = rows.reduce((s, r) => s + r.count, 0);

  return (
    <div className="flex h-full flex-col rounded-xl border border-zinc-800 bg-zinc-900">
      <div className="border-b border-zinc-800 px-5 py-4">
        <h2 className="text-sm font-bold text-zinc-100">Channel breakdown</h2>
        <p className="mt-0.5 truncate text-xs text-zinc-400">
          Who reached <span className="font-medium text-zinc-300">{STAGE_LABEL[focusedStage]}</span>
        </p>
      </div>

      <div className="flex-1 space-y-3 px-5 py-4">
        {rows.map((r) => {
          const pct = stageCount === 0 ? 0 : (r.count / stageCount) * 100;
          const widthPct = (r.count / maxCount) * 100;
          return (
            <div key={r.channel}>
              <div className="mb-1 flex items-baseline justify-between gap-2 text-xs">
                <span className="min-w-0 truncate text-zinc-300">{CHANNEL_LABEL[r.channel]}</span>
                <span className="shrink-0 tabular-nums text-zinc-400">
                  {formatCount(r.count)} · {formatPct(pct, 1)}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
                <div className="h-full rounded-full bg-amber-400 motion-reduce:transition-none" style={{ width: `${widthPct}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="border-t border-zinc-800 px-5 py-3 text-xs text-zinc-400">
        Sums to <span className="font-medium tabular-nums text-zinc-300">{formatCount(sum)}</span> — matches the funnel&apos;s{" "}
        {STAGE_LABEL[focusedStage].toLowerCase()} count exactly.
      </div>
    </div>
  );
}
