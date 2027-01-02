"use client";

import { ArrowRight, ShieldCheck } from "lucide-react";
import { PriorityStack } from "./PriorityStack";
import { WeightBar } from "./WeightBar";
import { ProductCard } from "./ProductCard";
import { FACTORS, TOTAL_WEIGHT, type FactorKey, type RankedListing } from "./data";
import { COLOR } from "./theme";

/**
 * Hero-fold notes (mobile 390x900 and desktop ~900px-tall):
 * - The device (PriorityStack + WeightBar) AND the top-pick ProductCard — with all 4 badges —
 *   render inside THIS component, not a sibling section.
 * - Mobile document order: wordmark/eyebrow -> h1 -> cited stat line -> device -> CTA -> top-pick
 *   card. Copy is kept short and the device's own compact mode (icon-only rows, no second header
 *   line, single-line caption) is tuned specifically so this whole stack fits before 900px.
 * - At `lg`, an explicit 12-col grid places the text/device column and the proof-card column
 *   side by side via `col-start`/`row-start`, without duplicating any markup.
 * - The extra "recalculates live" caption under the card is `hidden` below `lg` purely to save
 *   mobile height; nothing it says is new information (the card's badges already say it).
 */
export function Hero({
  order,
  weights,
  winner,
  onReorder,
}: {
  order: FactorKey[];
  weights: Record<FactorKey, number>;
  winner: RankedListing;
  onReorder: (next: FactorKey[]) => void;
}) {
  const bottomFactor = FACTORS[order[order.length - 1]];
  const topWeight = weights[order[0]];
  const bottomWeight = weights[order[order.length - 1]];

  return (
    <section className="relative px-4 pt-6 pb-8 sm:px-6 lg:px-10 lg:pt-14 lg:pb-16">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start lg:gap-x-10 lg:gap-y-5">
          {/* wordmark + eyebrow */}
          <div className="min-w-0 lg:col-span-7 lg:col-start-1 lg:row-start-1">
            <p
              className="text-base font-extrabold"
              style={{ fontFamily: "var(--font-display-grotesk)", color: COLOR.ink, letterSpacing: "-0.02em" }}
            >
              repick
            </p>
            <p
              className="mt-1.5 text-[11px] font-semibold"
              style={{ color: COLOR.accentStrong, letterSpacing: "0.28em" }}
            >
              PRIORITY-MATCHED RESALE
            </p>
          </div>

          {/* h1 — mobile and lg clamp values split so the mobile scale never overflows 390px */}
          <div className="min-w-0 lg:col-span-7 lg:col-start-1 lg:row-start-2">
            <h1
              className="text-[clamp(2rem,1.9rem+0.4vw,2.3rem)] lg:text-[clamp(2.6rem,0.88rem+2.7vw,3.5rem)]"
              style={{
                fontFamily: "var(--font-display-grotesk)",
                fontWeight: 800,
                letterSpacing: "-0.02em",
                lineHeight: 1.04,
                color: COLOR.ink,
              }}
            >
              Rank what matters.
              <br />
              The market reorders.
            </h1>
          </div>

          {/* cited stat line — reads straight off the `winner` prop, which is `deriveRanking(order).winner`
              computed once in LandingShell. No number here is a second, separately-typed literal. */}
          <div className="min-w-0 lg:col-span-7 lg:col-start-1 lg:row-start-3">
            <p className="lg:max-w-[46ch] text-sm leading-relaxed sm:text-base" style={{ color: COLOR.fgSoft }}>
              Drag the five priorities below. Your top pick:{" "}
              <strong style={{ color: COLOR.ink, fontWeight: 600 }}>{winner.title}</strong>,{" "}
              <span className="tabular-nums font-semibold" style={{ color: COLOR.accentStrong }}>
                {winner.matchPct}% match
              </span>
              , {winner.grade}.
            </p>
          </div>

          {/* device */}
          <div className="min-w-0 lg:col-span-7 lg:col-start-1 lg:row-start-4">
            <div
              id="priority-stack"
              className="min-w-0 rounded-2xl p-2.5 lg:p-4"
              style={{ backgroundColor: COLOR.surface, border: `1px solid ${COLOR.border}` }}
            >
              <div className="flex min-w-0 items-baseline justify-between gap-2 px-0.5">
                <p
                  className="text-[10px] font-semibold lg:text-[11px]"
                  style={{ color: COLOR.muted, letterSpacing: "0.28em" }}
                >
                  PRIORITY STACK
                </p>
                <p className="hidden shrink-0 text-[11px] lg:block" style={{ color: COLOR.muted }}>
                  Drag, or use the arrows
                </p>
              </div>

              <div className="mt-2 lg:mt-3">
                <PriorityStack order={order} onReorder={onReorder} />
              </div>

              <div className="mt-3 min-w-0 lg:mt-4">
                <WeightBar order={order} weights={weights} />
                <p
                  className="mt-1.5 text-[10px] leading-snug tabular-nums lg:text-[11px]"
                  style={{ color: COLOR.muted, letterSpacing: "0.12em" }}
                >
                  FIG. 01 — {order[0].toUpperCase()} {topWeight}/{TOTAL_WEIGHT} · {order[order.length - 1].toUpperCase()}{" "}
                  {bottomWeight}/{TOTAL_WEIGHT}
                </p>
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="min-w-0 lg:col-span-7 lg:col-start-1 lg:row-start-5">
            <a
              href="#rankings"
              className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ backgroundColor: COLOR.accentStrong, color: "#FFFFFF", outlineColor: COLOR.accentStrong }}
            >
              See the full live ranking
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>

          {/* top-pick product-proof card */}
          <div className="flex min-w-0 flex-col gap-2 lg:col-span-5 lg:col-start-8 lg:row-start-1 lg:row-span-5 lg:self-start">
            <p className="text-[11px] font-semibold" style={{ color: COLOR.muted, letterSpacing: "0.16em" }}>
              YOUR TOP PICK, LIVE
            </p>
            <ProductCard listing={winner} />
            <p
              className="hidden items-center gap-1.5 text-[11px] lg:flex"
              style={{ color: COLOR.muted }}
            >
              <ShieldCheck size={12} aria-hidden="true" style={{ color: COLOR.accentStrong }} />
              Swaps the instant you reorder the stack — try moving {bottomFactor.label.toLowerCase()} to the
              top.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
