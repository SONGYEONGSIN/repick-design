"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import { FlowDiagram } from "./FlowDiagram";
import { TagGroup } from "./TagGroup";
import {
  NUM_LISTINGS,
  PRESETS,
  TOLERANCE_TAGS,
  TURNAROUND_TAGS,
  matchesPreset,
  type FlowResult,
  type Preset,
  type ToleranceId,
  type TurnaroundId,
} from "./data";
import { COLOR } from "./theme";

/**
 * Hero-fold notes:
 * - The entire proof device — both tag groups, the preset buttons, and the
 *   live flow diagram with its three real counts — renders INSIDE this
 *   component, not a section below it.
 * - Mobile document order: wordmark/eyebrow -> h1 -> cited live stat line ->
 *   device (presets, tag groups, diagram) -> CTA. At `lg`, an explicit
 *   12-col grid keeps that same single column, just wider, so nothing here
 *   depends on a second column to fit the fold.
 * - Headline clamp is split mobile/`lg` so the mono face — wider per
 *   character than a grotesk/sans face at the same size — never overflows a
 *   375-390px viewport while still reading large on desktop.
 */
export function Hero({
  tolerance,
  turnaround,
  flow,
  onToggleTolerance,
  onToggleTurnaround,
  onApplyPreset,
}: {
  tolerance: ToleranceId[];
  turnaround: TurnaroundId[];
  flow: FlowResult;
  onToggleTolerance: (id: ToleranceId) => void;
  onToggleTurnaround: (id: TurnaroundId) => void;
  onApplyPreset: (preset: Preset) => void;
}) {
  return (
    <section className="relative px-4 pt-6 pb-8 sm:px-6 lg:px-10 lg:pb-16 lg:pt-14">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-x-10">
          {/* wordmark + eyebrow */}
          <div className="min-w-0 lg:col-span-7">
            <p className="text-base font-extrabold" style={{ color: COLOR.ink, letterSpacing: "-0.02em" }}>
              repick
            </p>
            <p
              className="mt-1.5 text-[11px] font-semibold"
              style={{ color: COLOR.accentStrong, letterSpacing: "0.28em" }}
            >
              ELIGIBILITY, RECOMPUTED LIVE
            </p>
          </div>

          {/* h1 */}
          <div className="min-w-0 lg:col-span-7">
            <h1
              className="text-[clamp(1.9rem,1.65rem+1.1vw,2.15rem)] lg:text-[clamp(2.4rem,0.6rem+2.6vw,3.2rem)]"
              style={{
                fontFamily: "var(--font-display-mono)",
                fontWeight: 800,
                letterSpacing: "-0.01em",
                lineHeight: 1.08,
                color: COLOR.ink,
              }}
            >
              {NUM_LISTINGS} listings.
              <br />
              You set the terms.
            </h1>
          </div>

          {/* cited stat line — reads straight off `flow`, which is deriveFlow(tolerance, turnaround)
              computed once in LandingShell. No number here is a second, separately-typed literal. */}
          <div className="min-w-0 max-w-[430px] sm:max-w-[493px] lg:col-span-7">
            <p className="text-sm leading-relaxed sm:text-base" style={{ color: COLOR.fgSoft }}>
              Right now,{" "}
              <span className="tabular-nums font-semibold" style={{ color: COLOR.accentStrong }}>
                {flow.eligible} of {flow.full}
              </span>{" "}
              listings are eligible for you —{" "}
              <strong style={{ color: COLOR.ink, fontWeight: 600 }}>{flow.conditionFit}</strong> after your
              condition terms, then <strong style={{ color: COLOR.ink, fontWeight: 600 }}>{flow.eligible}</strong>{" "}
              after turnaround. Change a tag below and watch it recompute.
            </p>
          </div>

          {/* device */}
          <div className="min-w-0 lg:col-span-12">
            <div
              id="eligibility-flow"
              className="min-w-0 rounded-2xl p-4 lg:p-6"
              style={{ backgroundColor: COLOR.surface, border: `1px solid ${COLOR.border}` }}
            >
              <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-2">
                <p className="text-[10px] font-semibold lg:text-[11px]" style={{ color: COLOR.muted, letterSpacing: "0.28em" }}>
                  ELIGIBILITY FLOW
                </p>
                <div className="flex min-w-0 flex-wrap gap-1.5" role="group" aria-label="Quick presets">
                  {PRESETS.map((preset) => {
                    const active = matchesPreset(preset, tolerance, turnaround);
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onApplyPreset(preset)}
                        className="min-h-[28px] rounded-md px-2.5 py-1 text-[11px] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                        style={{
                          backgroundColor: active ? COLOR.ink : "transparent",
                          color: active ? "#FFFFFF" : COLOR.fgSoft,
                          border: `1px solid ${active ? COLOR.ink : COLOR.borderStrong}`,
                          outlineColor: COLOR.accentStrong,
                        }}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-6">
                <TagGroup
                  legend="ACCEPTABLE CONDITION"
                  caption="Select what you'll accept. More tags, more listings pass."
                  options={TOLERANCE_TAGS}
                  activeIds={tolerance}
                  onToggle={(id) => onToggleTolerance(id as ToleranceId)}
                />
                <TagGroup
                  legend="REQUIRED TURNAROUND"
                  caption="Select a speed ceiling. More tags, fewer listings pass."
                  options={TURNAROUND_TAGS}
                  activeIds={turnaround}
                  onToggle={(id) => onToggleTurnaround(id as TurnaroundId)}
                />
              </div>

              <div className="mt-5 min-w-0 rounded-xl p-3 lg:p-4" style={{ backgroundColor: COLOR.bg, border: `1px solid ${COLOR.border}` }}>
                <FlowDiagram full={flow.full} conditionFit={flow.conditionFit} eligible={flow.eligible} />
                <p
                  className="mt-3 text-[10px] leading-snug tabular-nums lg:text-[11px]"
                  style={{ color: COLOR.muted, letterSpacing: "0.12em" }}
                >
                  FIG. 01 — {flow.conditionFitPct}% CLEAR YOUR CONDITION TERMS · {flow.eligiblePct}% CLEAR BOTH
                </p>
                <p aria-live="polite" className="sr-only">
                  Full catalog {flow.full}. After your condition terms, {flow.conditionFit}. Eligible for you,{" "}
                  {flow.eligible}.
                </p>
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="min-w-0 lg:col-span-7">
            <a
              href="#product-preview"
              className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ backgroundColor: COLOR.accentStrong, color: "#FFFFFF", outlineColor: COLOR.accentStrong }}
            >
              <Sparkles size={16} aria-hidden="true" />
              Browse what&apos;s eligible
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
