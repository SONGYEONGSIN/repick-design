"use client";

import { ArrowRight } from "lucide-react";
import { Reveal } from "./Reveal";
import { echoAllocationSentence, type Weights } from "./data";
import { ACCENT_TEXT, BORDER, FG, FOCUS_RING, MUTED, PROSE_MD, PROSE_SM } from "./tokens";

/**
 * Quotes the exact live state of the allocator above: the sentence here is built by
 * `echoAllocationSentence`, fed the same `weights` object Client.tsx holds -- so whatever mix the
 * visitor last dragged to is still the number this page closes on, not a hardcoded figure that
 * would otherwise read as copy pretending to be derived.
 */
export function ClosingCta({ weights }: { weights: Weights }) {
  return (
    <section id="sell" className="px-6 py-24 sm:px-10 lg:px-16 lg:py-32" style={{ borderTop: `1px solid ${BORDER}` }}>
      <div className="mx-auto max-w-[760px] text-center">
        <Reveal>
          <p className="text-xs font-semibold uppercase" style={{ color: ACCENT_TEXT, letterSpacing: "0.28em" }}>
            Ready when you are
          </p>
          <h2
            className="mt-3 text-[clamp(2rem,5vw,3.2rem)] font-extrabold leading-[1.06] tracking-[-0.02em]"
            style={{ fontFamily: "var(--font-display-wide)", color: FG }}
          >
            List it, and we verify it the same way.
          </h2>
          <p
            className={`mt-5 ${PROSE_MD} mx-auto text-base font-semibold leading-[1.6]`}
            style={{ color: FG }}
            aria-live="polite"
          >
            {echoAllocationSentence(weights)}
          </p>
          <p className={`mt-3 ${PROSE_SM} mx-auto text-sm font-normal leading-[1.6]`} style={{ color: MUTED }}>
            Every listing you publish gets the same condition grading, price check, delivery
            estimate, and seller-trust record the allocator above just weighed for you.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href="#allocate"
              className={`inline-flex min-h-11 items-center gap-2 rounded-full px-6 text-sm font-semibold ${FOCUS_RING}`}
              style={{ backgroundColor: FG, color: "#FFFFFF" }}
            >
              List your first item
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
            <span className="text-sm font-normal" style={{ color: MUTED }}>
              Free to list. We only take a cut when it sells.
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
