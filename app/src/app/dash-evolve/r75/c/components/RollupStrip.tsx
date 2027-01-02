"use client";

import { Card } from "./ui";

/**
 * Rollup strip — a summary surface deliberately kept out of `selection`'s blast radius.
 *
 * Its counts are always visible as plain text (never hidden behind hover), and come from whichever
 * group list the active view passes in (weekday totals in Calendar, status totals in Board). The
 * ONLY thing hover/focus changes is which single tile gets the teal highlight ring — driven by
 * `hoveredKey`, which is written exclusively by the weekday headers (Calendar) or column headers
 * (Board), never by clicking a day or a card. Selecting a day or a card never touches this strip.
 */
export function RollupStrip({
  heading,
  groups,
  hoveredKey,
}: {
  heading: string;
  groups: { key: string; label: string; count: number }[];
  hoveredKey: string | null;
}) {
  return (
    <Card>
      <section aria-labelledby="rollup-heading" className="min-w-0">
        <h2 id="rollup-heading" className="sr-only">
          {heading}
        </h2>
        <div className={`grid min-w-0 gap-2 grid-cols-2 sm:grid-cols-4 ${groups.length >= 7 ? "lg:grid-cols-7" : ""}`}>
          {groups.map((g) => {
            const isHovered = g.key === hoveredKey;
            return (
              <div
                key={g.key}
                className={`min-w-0 rounded-xl border px-3 py-2.5 transition-colors motion-reduce:transition-none ${
                  isHovered ? "border-teal-400/60 bg-teal-500/10" : "border-white/10 bg-white/[0.03]"
                }`}
              >
                <p className="truncate text-[11px] font-medium uppercase tracking-[0.06em] text-zinc-400">{g.label}</p>
                <p className={`mt-0.5 text-lg font-semibold tabular-nums ${isHovered ? "text-teal-300" : "text-zinc-50"}`}>{g.count}</p>
              </div>
            );
          })}
        </div>
      </section>
    </Card>
  );
}
