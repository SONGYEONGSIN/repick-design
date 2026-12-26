"use client";

import { CATEGORIES, type CategoryId } from "./data";
import { HAIRLINE, FOCUS, INK_FAINT, INK_PRIMARY, MOTION, NUM, cls } from "./theme";
import { MeterBar, PanelHeader, Pill, TrendLine } from "./kit";

export default function CategoryBoard({
  selectedCategoryId,
  onSelectCategory,
}: {
  selectedCategoryId: CategoryId | "all";
  onSelectCategory: (id: CategoryId | "all") => void;
}) {
  return (
    <section className={cls("flex flex-col rounded-2xl border p-4 sm:p-5", HAIRLINE, "bg-zinc-900 shadow-sm shadow-black/20")} aria-labelledby="category-board-heading">
      <PanelHeader title={<span id="category-board-heading">Match rate by category</span>} hint="Shares the chart's category scope — click a row to focus the chart on it." />

      <ul className="mt-3 flex-1 space-y-2">
        {CATEGORIES.map((c) => {
          const active = selectedCategoryId === c.id;
          return (
            <li key={c.id}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => onSelectCategory(active ? "all" : c.id)}
                className={cls(
                  "w-full rounded-xl border px-3 py-2.5 text-left",
                  MOTION,
                  FOCUS,
                  active ? "border-[#14B8A6]/40 bg-[#14B8A6]/10" : cls(HAIRLINE, "hover:bg-white/[0.045]"),
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className={cls("min-w-0 truncate text-sm font-medium", active ? "text-[#14B8A6]" : INK_PRIMARY)}>{c.label}</span>
                  <span className="flex shrink-0 items-center gap-2">
                    <TrendLine values={c.trend7} ariaLabel={`${c.label} 7-day match rate trend, ending at ${c.matchRate.toFixed(1)} percent`} />
                    <span className={cls("text-sm font-semibold", NUM, active ? "text-[#14B8A6]" : INK_PRIMARY)}>{c.matchRate.toFixed(1)}%</span>
                  </span>
                </div>
                <div className="mt-2">
                  <MeterBar pct={c.matchRate} label={`${c.label} match rate`} />
                </div>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className={cls("text-xs font-normal", NUM, INK_FAINT)}>{c.resolved.toLocaleString("en-US")} resolved</span>
                  <Pill>{c.pending.toLocaleString("en-US")} pending</Pill>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
