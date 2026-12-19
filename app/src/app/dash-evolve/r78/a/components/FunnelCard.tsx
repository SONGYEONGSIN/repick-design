"use client";

import { useState } from "react";
import { COHORT_LABEL, COHORT_TOTAL, FUNNEL_STAGES, funnelPct } from "../lib/data";
import { MUTED, MOTION } from "../lib/theme";

// All state here (`hoveredId`) is local and ephemeral: it only shows/hides this card's own
// tooltip, is never lifted to the page, and is read by nothing else — hovering or focusing a
// stage never touches the feed or the blockers list.
export function FunnelCard() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const hovered = FUNNEL_STAGES.find((s) => s.id === hoveredId) ?? null;
  const hoveredIdx = hovered ? FUNNEL_STAGES.findIndex((s) => s.id === hoveredId) : -1;
  const prevCount = hoveredIdx > 0 ? FUNNEL_STAGES[hoveredIdx - 1].count : null;

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm">
      <h2 className="text-sm font-semibold text-zinc-900">Cohort activation funnel</h2>
      <p className={`mt-0.5 text-xs font-normal ${MUTED}`}>
        {COHORT_LABEL} · <span className="tabular-nums">{COHORT_TOTAL}</span> companies
      </p>

      <ul className="mt-4 flex flex-col gap-2.5">
        {FUNNEL_STAGES.map((stage) => {
          const pct = funnelPct(stage.count);
          return (
            <li key={stage.id}>
              <button
                type="button"
                onMouseEnter={() => setHoveredId(stage.id)}
                onMouseLeave={() => setHoveredId((id) => (id === stage.id ? null : id))}
                onFocus={() => setHoveredId(stage.id)}
                onBlur={() => setHoveredId((id) => (id === stage.id ? null : id))}
                className="group block w-full rounded-lg text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                aria-describedby={hoveredId === stage.id ? "funnel-tooltip" : undefined}
              >
                <div className="flex items-baseline justify-between gap-2 text-xs">
                  <span className="font-medium text-zinc-700">{stage.label}</span>
                  <span className="shrink-0 tabular-nums text-zinc-500">
                    <span className="font-semibold text-zinc-900">{stage.count}</span> · {pct}%
                  </span>
                </div>
                <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                  <div
                    className={`h-full rounded-full bg-blue-600 ${MOTION} group-hover:bg-blue-700`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      <p id="funnel-tooltip" role="status" className={`mt-3 min-h-[2rem] text-xs font-normal ${MUTED}`}>
        {hovered
          ? prevCount !== null
            ? `${hovered.label}: ${hovered.count} companies (${funnelPct(hovered.count)}% of cohort) — ${prevCount - hovered.count} dropped off from the previous stage.`
            : `${hovered.label}: ${hovered.count} companies — the full cohort.`
          : "Hover or focus a stage for its drop-off from the previous step."}
      </p>
    </div>
  );
}
