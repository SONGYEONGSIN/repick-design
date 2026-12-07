"use client";

import { ArrowRight } from "lucide-react";
import { PRODUCTS, type CheckpointId } from "./data";
import { TOTAL_CHECKS, qualifiedCount, trustScore } from "./model";
import { ACCENT, ACCENT_TINT, FG, FOCUS_RING, MUTED, ON_ACCENT_TEXT, PROSE_WIDTH_CTA } from "./tokens";

interface ClosingCtaProps {
  revealed: ReadonlySet<CheckpointId>;
}

/**
 * Cites the SAME score and qualified count the checklist, the meter and the product cards all
 * just computed from `revealed` — never a separate hardcoded number. At score 0 this reads as an
 * honest nudge back to the checklist rather than a fabricated result.
 */
export function ClosingCta({ revealed }: ClosingCtaProps) {
  const score = trustScore(revealed);
  const qualified = qualifiedCount(PRODUCTS, score);

  return (
    <section id="start" className="px-4 py-16 sm:px-8 lg:px-12 lg:py-24">
      <div className={PROSE_WIDTH_CTA}>
        <h2 className="text-[clamp(1.9rem,4vw+1rem,2.8rem)] font-extrabold leading-[1.08] tracking-[-0.02em]" style={{ color: FG }}>
          {score > 0 ? (
            <>
              You reached a trust score of <span style={{ color: ACCENT_TINT }}>{score}/100</span> —{" "}
              {qualified} of {PRODUCTS.length} listings are protected.
            </>
          ) : (
            <>No checks opened yet — none of the {PRODUCTS.length} listings are protected at a score of 0.</>
          )}
        </h2>
        <p className="mt-4 text-[16px] font-normal leading-[1.6]" style={{ color: MUTED }}>
          {score >= 100 ? (
            <>Every check is open. All {PRODUCTS.length} listings below carry full buyer protection — browse with the whole trust score behind you.</>
          ) : score > 0 ? (
            <>
              Open {TOTAL_CHECKS - revealed.size} more check{TOTAL_CHECKS - revealed.size === 1 ? "" : "s"} above
              and the score, and which listings qualify, keeps moving — nothing here is fixed in advance.
            </>
          ) : (
            <>Open just one check above and the first listing flips to protected immediately.</>
          )}
        </p>
        <a
          href="#checklist"
          className={`mt-7 inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-[15px] font-semibold ${FOCUS_RING}`}
          style={{ backgroundColor: ACCENT, color: ON_ACCENT_TEXT }}
        >
          {score >= 100 ? `Browse all ${PRODUCTS.length} protected listings` : "Keep opening checks"}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
