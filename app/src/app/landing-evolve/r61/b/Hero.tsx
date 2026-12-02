"use client";

import { ArrowRight } from "lucide-react";
import { DeviceScrub } from "./DeviceScrub";
import { ProductCard } from "./ProductCard";
import { COLOR } from "./theme";
import { PRODUCTS } from "./data";
import type { VerificationRatchet } from "./useVerificationRatchet";

/**
 * Hero fold notes:
 * - The device (DeviceScrub) and the product-proof cards render inside THIS component's own
 *   JSX, not in a sibling section.
 * - DOM/source order (mobile, single column) is: wordmark/eyebrow -> h1 -> subhead -> device ->
 *   CTA -> proof cards. The headline is first; the device sits near the top, not buried.
 * - On `lg:`, every block gets an explicit `lg:col-start` / `lg:row-start` so the text column
 *   and the proof-card column sit side by side WITHOUT needing a different source order — no
 *   markup duplication, just CSS grid placement.
 * - Proof cards use the `compact` ProductCard variant (80px thumbnail, horizontal layout) so
 *   they stay light on the mobile vertical budget even with all four badges visible.
 */
export function Hero(ratchet: VerificationRatchet) {
  const { livePosition, earnedStageIds, earnedCount, confidenceScore, justUnlockedId, handleScrub } = ratchet;
  const heroProducts = PRODUCTS.slice(0, 2);

  return (
    <section className="relative px-4 pt-10 pb-12 sm:px-6 lg:px-10 lg:pt-16 lg:pb-20">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-x-10 lg:gap-y-5">
          {/* wordmark + eyebrow */}
          <div className="lg:col-start-1 lg:col-span-7 lg:row-start-1">
            <p
              className="text-lg font-extrabold"
              style={{ fontFamily: "var(--font-display-wide)", color: COLOR.fg }}
            >
              repick
            </p>
            <p
              className="mt-2 text-xs font-semibold"
              style={{ color: COLOR.accentTint, letterSpacing: "0.28em" }}
            >
              VERIFIED RESALE PIPELINE
            </p>
          </div>

          {/* h1 */}
          <div className="lg:col-start-1 lg:col-span-7 lg:row-start-2">
            <h1
              style={{
                fontFamily: "var(--font-display-wide)",
                fontWeight: 800,
                letterSpacing: "-0.02em",
                lineHeight: 1.05,
                fontSize: "clamp(2.1rem, 4.4vw + 1rem, 4rem)",
                color: COLOR.fg,
              }}
            >
              Every device earns its listing.
            </h1>
          </div>

          {/* subhead — 500px container: 16px mobile -> 500/(0.44*16) ≈ 71 chars/line;
              18px desktop (sm:text-lg) -> 500/(0.44*18) ≈ 63 chars/line. Both clear the
              75-char ceiling with room to spare. */}
          <div className="lg:col-start-1 lg:col-span-7 lg:row-start-3">
            <p
              className="max-w-[500px] text-base leading-relaxed sm:text-lg"
              style={{ color: COLOR.fgSoft, lineHeight: 1.6 }}
            >
              repick runs every trade-in through a six-stage verification pipeline. Drag the
              scrub below to see a listing earn its price confidence, stage by stage.
            </p>
          </div>

          {/* device */}
          <div className="lg:col-start-1 lg:col-span-7 lg:row-start-4">
            <DeviceScrub
              livePosition={livePosition}
              earnedStageIds={earnedStageIds}
              earnedCount={earnedCount}
              confidenceScore={confidenceScore}
              justUnlockedId={justUnlockedId}
              onScrub={handleScrub}
            />
          </div>

          {/* CTA — single CTA for the hero */}
          <div className="lg:col-start-1 lg:col-span-7 lg:row-start-5">
            <a
              href="#listings"
              className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
              style={{ backgroundColor: COLOR.accent, color: "#FFFFFF", outlineColor: COLOR.accentTint }}
            >
              Browse verified listings
              <ArrowRight size={16} aria-hidden="true" />
            </a>
          </div>

          {/* proof cards */}
          <div className="flex flex-col gap-3 lg:col-start-8 lg:col-span-5 lg:row-start-1 lg:row-span-5 lg:self-start">
            <p
              className="text-[11px] font-semibold"
              style={{ color: COLOR.muted, letterSpacing: "0.16em" }}
            >
              LIVE LISTINGS ON THIS PIPELINE
            </p>
            {heroProducts.map((p) => (
              <ProductCard key={p.id} product={p} variant="compact" />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
