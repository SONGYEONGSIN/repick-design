"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { FOCUS, TRANSITION, TEXT_AUX, TEXT_PRIMARY, TEXT_SECONDARY, NUM, cx } from "../lib/ui";
import { STAGE_ORDER, STAGE_LABEL, CHANNEL_ORDER, CHANNEL_LABEL, CHANNEL_WEIGHT, apportion, formatCount, formatPct, type StageKey } from "../lib/data";

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/** Visual-only floor so the smallest stage's bar never collapses to an unreadable sliver — the
 *  text numbers beside it stay exact regardless of this floor. */
function widthFrac(count: number, max: number): number {
  const raw = max === 0 ? 0 : count / max;
  return Math.max(round2(raw), 0.16);
}

function topChannel(count: number): { label: string; pct: number } {
  const split = apportion(count, CHANNEL_WEIGHT);
  let bestChannel = CHANNEL_ORDER[0];
  let bestCount = -1;
  for (const c of CHANNEL_ORDER) {
    if (split[c] > bestCount) {
      bestCount = split[c];
      bestChannel = c;
    }
  }
  const pct = count === 0 ? 0 : (bestCount / count) * 100;
  return { label: CHANNEL_LABEL[bestChannel], pct };
}

interface FunnelProps {
  totals: number[];
  focusedStage: StageKey;
  onFocusStage: (stage: StageKey) => void;
}

/** The page's hero visualization: a 5-stage trapezoid funnel. Clicking a stage sets
 *  `focusedStage`, which feeds ONLY the BreakdownPanel beside it (a narrow, single-widget pin) —
 *  it never touches the independent cohort table below. Hovering/focusing a stage is fully
 *  ephemeral: it swaps the live status line at the bottom and nothing else, and never persists
 *  once the pointer leaves. See CohortTable for why the two surfaces are deliberately NOT
 *  cross-filtered. */
export function Funnel({ totals, focusedStage, onFocusStage }: FunnelProps) {
  const [hoveredStage, setHoveredStage] = useState<StageKey | null>(null);
  const max = totals[0];
  const activeStage = hoveredStage ?? focusedStage;
  const activeIndex = STAGE_ORDER.indexOf(activeStage);
  const activeCount = totals[activeIndex];
  const activeTop = topChannel(activeCount);

  const statusText = `${STAGE_LABEL[activeStage]}: ${formatCount(activeCount)} contacts, ${formatPct(
    max === 0 ? 0 : (activeCount / max) * 100,
  )} of signups reached this stage. Largest source channel: ${activeTop.label} at ${formatPct(activeTop.pct, 0)}.`;

  return (
    <div className="rounded-xl border border-white/10 bg-zinc-900">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 px-5 py-4">
        <h2 className={cx("text-sm font-bold", TEXT_PRIMARY)}>{"Signup → paid conversion funnel"}</h2>
        <p className={cx("text-xs font-normal", TEXT_AUX)}>Click a stage to pin the breakdown panel. Hover or tab in for detail.</p>
      </div>

      <div className="px-5 py-5 sm:px-6">
        <ol className="space-y-1">
          {STAGE_ORDER.map((stage, i) => {
            const count = totals[i];
            const nextCount = i < STAGE_ORDER.length - 1 ? totals[i + 1] : count;
            const pctOfTop = max === 0 ? 0 : (count / max) * 100;
            const isFocused = stage === focusedStage;
            const isHovered = stage === hoveredStage;
            const wTop = widthFrac(count, max);
            const wBottom = widthFrac(nextCount, max);
            const clipPath = `polygon(${round2(50 - wTop * 50)}% 0%, ${round2(50 + wTop * 50)}% 0%, ${round2(50 + wBottom * 50)}% 100%, ${round2(50 - wBottom * 50)}% 100%)`;

            const dropCount = i < STAGE_ORDER.length - 1 ? count - totals[i + 1] : null;
            const dropPct = dropCount !== null && count > 0 ? (dropCount / count) * 100 : null;

            return (
              <li key={stage}>
                <button
                  type="button"
                  onClick={() => onFocusStage(stage)}
                  onMouseEnter={() => setHoveredStage(stage)}
                  onMouseLeave={() => setHoveredStage(null)}
                  onFocus={() => setHoveredStage(stage)}
                  onBlur={() => setHoveredStage(null)}
                  aria-pressed={isFocused}
                  className={cx(
                    "block w-full rounded-md px-2 py-2.5 text-left",
                    TRANSITION,
                    FOCUS,
                    isFocused ? "bg-amber-400/10" : "hover:bg-white/[0.05]",
                  )}
                >
                  <div className="mb-2 flex flex-col gap-1 sm:min-w-0 sm:flex-row sm:items-center sm:justify-between sm:gap-x-3 sm:gap-y-0">
                    <span className={cx("flex min-w-0 items-center text-sm font-medium", TEXT_SECONDARY)}>
                      <span
                        className={cx(
                          "mr-2 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold leading-none",
                          isFocused ? "bg-amber-400 text-zinc-950" : "bg-white/10 text-zinc-400",
                        )}
                      >
                        {i + 1}
                      </span>
                      <span className="truncate">{STAGE_LABEL[stage]}</span>
                    </span>
                    <span className={cx("shrink-0 text-lg font-bold sm:text-2xl", NUM, TEXT_PRIMARY)}>{formatCount(count)}</span>
                  </div>

                  <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
                    <div className="relative h-10 w-full overflow-hidden rounded-md bg-white/[0.06] sm:h-12 sm:flex-1">
                      <div
                        className={cx("absolute inset-y-0 left-0 right-0", isFocused || isHovered ? "bg-amber-400" : "bg-amber-400/70")}
                        style={{ clipPath }}
                      />
                    </div>
                    <span className={cx("block text-right text-xs font-normal sm:w-16 sm:shrink-0 sm:text-sm md:w-20", NUM, TEXT_AUX)}>
                      {formatPct(pctOfTop, 1)}
                    </span>
                  </div>
                </button>

                {dropCount !== null && dropPct !== null && (
                  <div className={cx("flex items-center justify-center gap-2 py-2 text-xs font-normal", TEXT_AUX)}>
                    <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className={NUM}>
                      {formatCount(dropCount)} dropped off ({formatPct(dropPct, 1)})
                    </span>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      <div role="status" aria-live="polite" className={cx("border-t border-white/10 px-5 py-3 text-xs font-normal sm:px-6", TEXT_AUX)}>
        {statusText}
      </div>
    </div>
  );
}
