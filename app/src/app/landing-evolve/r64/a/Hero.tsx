"use client";

import { ArrowRight } from "lucide-react";
import { ProductCard } from "./ProductCard";
import { PRODUCTS, type CheckpointId } from "./data";
import { trustScore } from "./model";
import { ACCENT, ACCENT_TINT, EYEBROW, FG, FOCUS_RING, MUTED, ON_ACCENT_TEXT, PROSE_WIDTH_HERO } from "./tokens";

interface HeroProps {
  revealed: ReadonlySet<CheckpointId>;
}

/**
 * Hero: headline, subhead, single CTA, AND one full product-preview card (all four required proof
 * badges — match %, condition grade, verification badge, before/after discount) are all literal
 * descendants of THIS component, never a sibling section rendered after it. At 390px width this
 * JSX stacks into one column in source order — headline/sub/CTA first, card second — with no
 * mobile-only reordering, and the whole stack is sized to clear the fold without scrolling.
 *
 * The card's "Protection pending / Protected" line reads the live trust score via the shared
 * `revealed` set, so the very first proof a visitor sees already answers "does tapping something
 * below actually change anything" — yes, before they've even reached the checklist section.
 */
export function Hero({ revealed }: HeroProps) {
  const score = trustScore(revealed);
  const flagship = PRODUCTS[0];

  return (
    <section id="hero" className="px-4 pb-5 pt-5 sm:px-8 sm:pb-14 sm:pt-10 lg:px-12 lg:pb-16 lg:pt-14">
      <div className="grid max-w-[1180px] gap-4 lg:grid-cols-[1.05fr_1fr] lg:items-start lg:gap-12">
        <div className="min-w-0">
          <p className={EYEBROW} style={{ color: ACCENT_TINT }}>
            Trust checklist
          </p>
          <h1
            className="mt-2 text-[clamp(1.6rem,7vw+0.3rem,2.1rem)] font-extrabold leading-[1.1] tracking-[-0.02em] lg:text-[clamp(2.6rem,2.4vw+2rem,3.9rem)]"
            style={{ color: FG }}
          >
            Tap to verify. Watch it qualify.
          </h1>
          <p className={`mt-2.5 text-[14px] font-normal leading-[1.5] sm:text-[17px] sm:leading-[1.6] ${PROSE_WIDTH_HERO}`} style={{ color: MUTED }}>
            Five checks, open in any order. Each one raises your trust score — and changes which
            listings qualify for buyer protection.
          </p>
          <a
            href="#checklist"
            className={`mt-4 inline-flex items-center gap-2 rounded-full px-6 py-2.5 text-[14px] font-semibold sm:py-3 sm:text-[15px] ${FOCUS_RING}`}
            style={{ backgroundColor: ACCENT, color: ON_ACCENT_TEXT }}
          >
            Open the checklist
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        <div className="min-w-0">
          <ProductCard product={flagship} score={score} variant="compact" />
        </div>
      </div>
    </section>
  );
}
