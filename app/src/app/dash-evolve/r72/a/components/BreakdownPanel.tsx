"use client";

import { TEXT_AUX, TEXT_PRIMARY, TEXT_SECONDARY, NUM, cx } from "../lib/ui";
import { STAGE_ORDER, STAGE_LABEL, CHANNEL_ORDER, CHANNEL_LABEL, CHANNEL_WEIGHT, apportion, formatCount, formatPct, type StageKey } from "../lib/data";

interface BreakdownPanelProps {
  totals: number[];
  focusedStage: StageKey;
}

/** Persistent, click-driven detail for whichever funnel stage is focused. This panel reacts to
 *  exactly one thing — the funnel's `focusedStage` — and nothing else: it never reads the cohort
 *  table's pinned week or hovered row, so it stays a single narrowly-scoped consumer rather than
 *  a second component threaded onto a shared selection id. */
export function BreakdownPanel({ totals, focusedStage }: BreakdownPanelProps) {
  const stageIndex = STAGE_ORDER.indexOf(focusedStage);
  const stageCount = totals[stageIndex];
  const split = apportion(stageCount, CHANNEL_WEIGHT);
  const rows = [...CHANNEL_ORDER].map((c) => ({ channel: c, count: split[c] })).sort((a, b) => b.count - a.count);
  const maxCount = rows[0]?.count || 1;
  const sum = rows.reduce((s, r) => s + r.count, 0);

  return (
    <div className="flex h-full flex-col rounded-xl border border-white/10 bg-zinc-900">
      <div className="border-b border-white/10 px-5 py-4">
        <h2 className={cx("text-sm font-bold", TEXT_PRIMARY)}>Channel breakdown</h2>
        <p className={cx("mt-0.5 truncate text-xs font-normal", TEXT_AUX)}>
          Who reached <span className={cx("font-medium", TEXT_SECONDARY)}>{STAGE_LABEL[focusedStage]}</span>
        </p>
      </div>

      <div className="flex-1 space-y-3 px-5 py-4">
        {rows.map((r) => {
          const pct = stageCount === 0 ? 0 : (r.count / stageCount) * 100;
          const widthPct = (r.count / maxCount) * 100;
          return (
            <div key={r.channel}>
              <div className="mb-1 flex items-baseline justify-between gap-2 text-xs">
                <span className={cx("min-w-0 truncate font-normal", TEXT_SECONDARY)}>{CHANNEL_LABEL[r.channel]}</span>
                <span className={cx("shrink-0 font-normal", NUM, TEXT_AUX)}>
                  {formatCount(r.count)}
                  {" · "}
                  {formatPct(pct, 1)}
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                <div className="h-full rounded-full bg-amber-400" style={{ width: `${widthPct}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className={cx("border-t border-white/10 px-5 py-3 text-xs font-normal", TEXT_AUX)}>
        Sums to <span className={cx("font-medium", NUM, TEXT_SECONDARY)}>{formatCount(sum)}</span>
        {" — matches the funnel's "}
        {STAGE_LABEL[focusedStage].toLowerCase()} count exactly.
      </div>
    </div>
  );
}
