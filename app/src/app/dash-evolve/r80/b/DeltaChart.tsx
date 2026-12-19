"use client";

import { ArrowDown, ArrowUp, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { CATEGORIES, TOTALS, categoryOf, type CategoryId } from "./data";
import { BUCKET_HINT, BUCKET_LABEL, HAIRLINE, FOCUS, INK_FAINT, INK_PRIMARY, MOTION, NUM, type DeltaBucket, cls } from "./theme";
import { PanelHeader, SegmentedTabs } from "./kit";

const BUCKET_ORDER: DeltaBucket[] = [-2, -1, 1, 2];
const PLOT_HEIGHT = 196;

export default function DeltaChart({
  selectedCategoryId,
  onSelectCategory,
}: {
  selectedCategoryId: CategoryId | "all";
  onSelectCategory: (id: CategoryId | "all") => void;
}) {
  // Ephemeral hover/focus axis (#2). State lives entirely inside this component —
  // it is never lifted to a parent and never written by a click anywhere else on
  // the page, so it cannot be confused with the queue's pin (#1), which is a
  // different variable, of a different type, read by a different widget.
  const [hoveredBucket, setHoveredBucket] = useState<DeltaBucket | null>(null);

  const scope = selectedCategoryId === "all" ? TOTALS : categoryOf(selectedCategoryId);
  const maxCount = Math.max(...BUCKET_ORDER.map((b) => scope.buckets[b]));
  const hovered = hoveredBucket !== null ? scope.buckets[hoveredBucket] : null;
  const hoveredHeightPct = hovered !== null ? (hovered / maxCount) * 100 : null;

  return (
    <section className={cls("rounded-2xl border p-4 sm:p-5", HAIRLINE, "bg-zinc-900 shadow-sm shadow-black/20")} aria-labelledby="delta-chart-heading">
      <PanelHeader
        title={<span id="delta-chart-heading">Where overrides land</span>}
        hint="Grade delta between the AI's initial grade and QA's verified grade, for resolved reviews."
        action={
          <SegmentedTabs
            ariaLabel="Chart scope"
            value={selectedCategoryId}
            onChange={onSelectCategory}
            options={[{ id: "all", label: "All" }, ...CATEGORIES.map((c) => ({ id: c.id, label: c.label.split(" ")[0] }))]}
          />
        }
      />

      {/* Persistent summary, visible before any hover — the bars below deliberately
          exclude the Δ0 "matched" count (it would dwarf every override bar on a
          linear scale), so its own value is always printed as text here instead. */}
      <div className={cls("mt-4 flex flex-wrap items-center gap-2 rounded-xl border px-3.5 py-2.5", HAIRLINE, "bg-white/[0.03]")}>
        <CheckCircle2 size={15} aria-hidden="true" className="shrink-0 text-[#14B8A6]" />
        <p className="text-sm font-normal text-zinc-300">
          <span className={cls("font-medium", NUM, INK_PRIMARY)}>
            Matched (Δ0): {scope.matched.toLocaleString("en-US")} · {((scope.matched / scope.resolved) * 100).toFixed(1)}%
          </span>{" "}
          of {scope.resolved.toLocaleString("en-US")} resolved reviews — not drawn to scale below, so the override bars stay readable.
        </p>
      </div>

      <div className="mt-5 flex gap-3 sm:gap-5" style={{ height: PLOT_HEIGHT + 56 }}>
        {BUCKET_ORDER.map((bucket) => {
          const count = scope.buckets[bucket];
          const pct = (count / scope.resolved) * 100;
          const heightPct = (count / maxCount) * 100;
          const isHovered = hoveredBucket === bucket;
          const Icon = bucket < 0 ? ArrowDown : ArrowUp;
          return (
            <div key={bucket} className="flex min-w-0 flex-1 flex-col items-center">
              <div className="relative flex w-full flex-1 items-end justify-center" style={{ height: PLOT_HEIGHT }}>
                {/* Crosshair guideline + tooltip for the hovered/focused bar only. */}
                {isHovered && hoveredHeightPct !== null ? (
                  <div
                    role="tooltip"
                    id={`delta-tip-${bucket}`}
                    className="pointer-events-none absolute inset-x-0 z-10 border-t border-dashed border-[#14B8A6]/50"
                    style={{ bottom: `${hoveredHeightPct}%` }}
                  >
                    <span className={cls("absolute left-1/2 top-0 w-max -translate-x-1/2 -translate-y-[calc(100%+8px)] rounded-lg border px-2.5 py-1.5 text-xs font-normal shadow-lg shadow-black/40", HAIRLINE, "bg-zinc-800 text-zinc-200")}>
                      <span className={cls("block font-medium", INK_PRIMARY)}>{BUCKET_LABEL[bucket]}</span>
                      <span className="block">{BUCKET_HINT[bucket]}</span>
                    </span>
                  </div>
                ) : null}
                {/* The button is the full plot-height hit target (well over the
                    24x24px minimum) so a thin bucket's bar never shrinks its own
                    clickable area — only the fill span inside it is proportional. */}
                <button
                  type="button"
                  aria-describedby={isHovered ? `delta-tip-${bucket}` : undefined}
                  aria-label={`${BUCKET_LABEL[bucket]}: ${count.toLocaleString("en-US")} reviews, ${pct.toFixed(1)} percent of resolved`}
                  onMouseEnter={() => setHoveredBucket(bucket)}
                  onMouseLeave={() => setHoveredBucket((b) => (b === bucket ? null : b))}
                  onFocus={() => setHoveredBucket(bucket)}
                  onBlur={() => setHoveredBucket((b) => (b === bucket ? null : b))}
                  className={cls("relative h-full w-full max-w-16 rounded-t-lg", MOTION, FOCUS)}
                >
                  <span
                    aria-hidden="true"
                    className={cls("absolute inset-x-0 bottom-0 rounded-t-lg", MOTION, isHovered ? "bg-[#1bcbb8]" : "bg-[#14B8A6]/80")}
                    style={{ height: `${Math.max(heightPct, 3)}%` }}
                  />
                </button>
              </div>
              <p className={cls("mt-2.5 text-sm font-semibold", NUM, INK_PRIMARY)}>{count.toLocaleString("en-US")}</p>
              <p className={cls("text-xs font-normal", NUM, INK_FAINT)}>{pct.toFixed(1)}%</p>
              <p className="mt-1 flex items-center gap-1 text-center text-[11px] font-medium text-zinc-300">
                <Icon size={11} aria-hidden="true" className={bucket < 0 ? "text-rose-300" : "text-amber-300"} />
                {bucket > 0 ? `+${bucket}` : bucket}
              </p>
            </div>
          );
        })}
      </div>
      <p className={cls("mt-1 text-center text-[11px] font-normal", INK_FAINT)}>Delta = AI grade − verified grade. Negative: AI under-graded. Positive: AI over-graded.</p>
    </section>
  );
}
