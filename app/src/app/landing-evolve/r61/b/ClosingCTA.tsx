"use client";

import { ArrowRight } from "lucide-react";
import { COLOR } from "./theme";

export function ClosingCTA({
  earnedCount,
  confidenceScore,
  totalStages,
}: {
  earnedCount: number;
  confidenceScore: number;
  totalStages: number;
}) {
  return (
    <section className="relative px-4 py-16 sm:px-6 lg:px-10 lg:py-28" style={{ backgroundColor: COLOR.surface }}>
      <div
        className="mx-auto flex max-w-4xl flex-col items-start gap-6 rounded-3xl p-8 sm:p-12 lg:flex-row lg:items-center lg:justify-between"
        style={{ backgroundColor: COLOR.bg, border: `1px solid ${COLOR.border}` }}
      >
        <div className="max-w-[460px]">
          <h2
            style={{ fontFamily: "var(--font-display-wide)", fontWeight: 800, letterSpacing: "-0.02em", color: COLOR.fg }}
            className="text-2xl sm:text-3xl"
          >
            Still on the scrub? That listing is sitting at {confidenceScore}%.
          </h2>
          {/* 430px container at 14px (text-sm) -> 430/(0.44*14) ≈ 70 chars/line */}
          <p className="mt-3 max-w-[430px] text-sm leading-relaxed" style={{ color: COLOR.fgSoft, lineHeight: 1.6 }}>
            {earnedCount} of {totalStages} verification stages are locked in right now — scroll
            back up and keep dragging forward to watch the price confidence climb.
          </p>
        </div>
        <a
          href="#listings"
          className="inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ backgroundColor: COLOR.accent, color: "#FFFFFF", outlineColor: COLOR.accentTint }}
        >
          Browse verified listings
          <ArrowRight size={16} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
