"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { COLOR } from "./theme";
import { TOGGLES, TRACKED_DAYS, formatUSD, type DerivedHeatmap } from "./data";

/**
 * Every figure here — the active-criteria count, the pass rate, the lowest qualifying price —
 * is read off the same `derived` object (`deriveHeatmap(toggles)`) the hero cites, passed down
 * from LandingShell. There is no second, hardcoded restating of a "live" number: if the viewer
 * flips a switch and scrolls down, this sentence has already changed to match.
 */
export function ClosingCTA({ derived }: { derived: DerivedHeatmap }) {
  const activeLabels = derived.activeIds.map((id) => TOGGLES[id].label.replace(" only", "").toLowerCase());
  const criteriaPhrase =
    activeLabels.length === 0
      ? "no required criteria"
      : activeLabels.length === 1
        ? activeLabels[0]
        : `${activeLabels.slice(0, -1).join(", ")} and ${activeLabels[activeLabels.length - 1]}`;

  return (
    <motion.section
      className="px-4 py-14 sm:px-6 lg:px-10 lg:py-20"
      aria-labelledby="cta-heading"
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.4 }}
    >
      <div className="mx-auto max-w-6xl">
        <div
          className="flex flex-col items-start gap-5 rounded-2xl p-6 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:p-10"
          style={{ backgroundColor: COLOR.surface, border: `1px solid ${COLOR.border}` }}
        >
          <div className="min-w-0 max-w-[27rem]">
            <h2 id="cta-heading" className="text-2xl font-extrabold lg:text-3xl" style={{ color: COLOR.fg, letterSpacing: "-0.02em" }}>
              Bring these filters to the full catalog.
            </h2>
            <p className="mt-3 text-sm leading-relaxed sm:text-base" style={{ color: COLOR.fgSoft }}>
              Requiring <span style={{ color: COLOR.fg, fontWeight: 600 }}>{criteriaPhrase}</span>, the last{" "}
              <span className="tabular-nums">{TRACKED_DAYS}</span> days of this listing cleared at{" "}
              <span className="tabular-nums font-semibold" style={{ color: COLOR.accentBright }}>
                {derived.passRate}%
              </span>
              , starting at{" "}
              <span className="tabular-nums font-semibold" style={{ color: COLOR.fg }}>
                {derived.lowestPassingPrice !== null ? formatUSD(derived.lowestPassingPrice) : "no qualifying price"}
              </span>
              . Adjust the switches above and this still updates.
            </p>
          </div>
          <a
            href="#criteria"
            className="inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ backgroundColor: COLOR.accent, color: COLOR.ink, outlineColor: COLOR.accentBright }}
          >
            Back to your criteria
            <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </motion.section>
  );
}
