"use client";

import { ArrowRight, CalendarDays } from "lucide-react";
import { CriteriaToggles } from "./CriteriaToggles";
import { PriceHeatmap } from "./PriceHeatmap";
import { COLOR } from "./theme";
import { TRACKED_DAYS, formatUSD, type DerivedHeatmap, type ToggleId, type ToggleState } from "./data";

/**
 * Hero-fold notes:
 * - The entire proof surface — the three criteria switches, the 30-day calendar heatmap, the
 *   live pass-rate stat, and the day-detail readout — renders INSIDE this component, above the
 *   single CTA, never pushed to a section below.
 * - Mobile document order: wordmark/eyebrow -> h1 -> live stat sentence -> switches -> calendar
 *   -> CTA. At `lg` an explicit 12-col grid puts the text column beside the device column.
 * - The h1 clamp is split mobile/`lg` so the mobile scale never overflows a 375px viewport while
 *   the desktop scale stays large.
 */
export function Hero({
  toggles,
  derived,
  selectedDay,
  onToggle,
  onSelectDay,
}: {
  toggles: ToggleState;
  derived: DerivedHeatmap;
  selectedDay: number;
  onToggle: (id: ToggleId) => void;
  onSelectDay: (day: number) => void;
}) {
  return (
    <section className="relative px-4 pt-6 pb-8 sm:px-6 lg:px-10 lg:pt-14 lg:pb-16">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start lg:gap-x-10 lg:gap-y-5">
          {/* wordmark + eyebrow */}
          <div className="min-w-0 lg:col-span-5 lg:col-start-1 lg:row-start-1">
            <p className="text-base font-extrabold" style={{ color: COLOR.fg, letterSpacing: "-0.02em" }}>
              repick
            </p>
            <p className="mt-1.5 text-[11px] font-semibold" style={{ color: COLOR.accentBright, letterSpacing: "0.28em" }}>
              DAY-BY-DAY VERIFICATION
            </p>
          </div>

          {/* h1 — mobile and lg clamp values split so the mobile scale never overflows 375px */}
          <div className="min-w-0 lg:col-span-5 lg:col-start-1 lg:row-start-2">
            <h1
              className="text-[clamp(2rem,1.86rem+0.45vw,2.35rem)] lg:text-[clamp(2.6rem,0.7rem+2.9vw,3.6rem)]"
              style={{ fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.04, color: COLOR.fg }}
            >
              Set your conditions.
              <br />
              Thirty days answer back.
            </h1>
          </div>

          {/* live stat sentence — reads straight off `derived`, computed once in LandingShell */}
          <div className="min-w-0 lg:col-span-5 lg:col-start-1 lg:row-start-3">
            <p className="max-w-[27rem] text-sm leading-relaxed sm:text-base" style={{ color: COLOR.fgSoft }}>
              Every cell to the right is one real recorded day for this listing. Switch on the
              criteria you require and{" "}
              <span className="tabular-nums font-semibold" style={{ color: COLOR.accentBright }}>
                {derived.passRate}% of the last {TRACKED_DAYS} days
              </span>{" "}
              would have qualified.
            </p>
          </div>

          {/* criteria switches */}
          <div id="criteria" className="min-w-0 lg:col-span-5 lg:col-start-1 lg:row-start-4">
            <div
              className="rounded-2xl p-3"
              style={{ backgroundColor: COLOR.surface, border: `1px solid ${COLOR.border}` }}
            >
              <p className="px-0.5 text-[10px] font-semibold" style={{ color: COLOR.muted, letterSpacing: "0.28em" }}>
                YOUR CRITERIA
              </p>
              <div className="mt-2">
                <CriteriaToggles toggles={toggles} onToggle={onToggle} />
              </div>
            </div>
          </div>

          {/* proof device: pass-rate stat + 30-day calendar heatmap — placed before the CTA in
              DOM order (mobile reading order) so the live proof is seen on the way to the CTA,
              never pushed past it. Its `lg:` placement below keeps the two-column desktop layout
              unaffected by this DOM position. */}
          <div className="flex min-w-0 flex-col gap-3 lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:row-span-5 lg:self-start">
            <div
              className="flex min-w-0 items-end justify-between gap-3 rounded-2xl p-4"
              style={{ backgroundColor: COLOR.surface, border: `1px solid ${COLOR.border}` }}
            >
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-[10px] font-semibold" style={{ color: COLOR.muted, letterSpacing: "0.16em" }}>
                  <CalendarDays aria-hidden="true" size={12} />
                  30-DAY PASS RATE, LIVE
                </p>
                <p className="mt-1 text-[2.75rem] font-extrabold leading-none tabular-nums lg:text-[3.25rem]" style={{ color: COLOR.fg }}>
                  {derived.passRate}
                  <span style={{ color: COLOR.muted }}>%</span>
                </p>
              </div>
              <div className="shrink-0 text-right tabular-nums">
                <p className="text-[11px]" style={{ color: COLOR.muted }}>
                  lowest qualifying price
                </p>
                <p className="text-lg font-semibold" style={{ color: COLOR.fg }}>
                  {derived.lowestPassingPrice !== null ? formatUSD(derived.lowestPassingPrice) : "—"}
                </p>
              </div>
            </div>

            <div
              id="price-heatmap"
              className="min-w-0 rounded-2xl p-3 lg:p-4"
              style={{ backgroundColor: COLOR.surface, border: `1px solid ${COLOR.border}` }}
            >
              <div className="flex min-w-0 items-baseline justify-between gap-2 px-0.5">
                <p className="text-[10px] font-semibold" style={{ color: COLOR.muted, letterSpacing: "0.28em" }}>
                  LAST {TRACKED_DAYS} DAYS
                </p>
                <p className="hidden shrink-0 text-[11px] lg:block" style={{ color: COLOR.muted }}>
                  Select a day for detail
                </p>
              </div>
              <div className="mt-2">
                <PriceHeatmap derived={derived} selectedDay={selectedDay} onSelectDay={onSelectDay} />
              </div>
            </div>
          </div>

          {/* CTA — explicit desktop placement keeps it under the text column at `lg:`,
              regardless of where it sits in DOM/mobile order above. */}
          <div className="min-w-0 lg:col-span-5 lg:col-start-1 lg:row-start-5">
            <a
              href="#catalog"
              className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ backgroundColor: COLOR.accent, color: COLOR.ink, outlineColor: COLOR.accentBright }}
            >
              Browse matching listings
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
