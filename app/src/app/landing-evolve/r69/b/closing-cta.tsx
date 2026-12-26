"use client";

import { ArrowRight } from "lucide-react";
import { AnimatedNumber } from "./animated-number";
import { formatUSD } from "./format";
import type { DerivedTotals } from "./data";
import { FOCUS_RING, PROSE_WIDTH_CTA } from "./tokens";

interface ClosingCTAProps {
  isResale: boolean;
  totals: DerivedTotals;
}

// The manipulation stays live all the way down here: this section reads the same totals object as
// ValueSplit, so the number in the heading changes with the toggle instead of freezing into a
// hardcoded string once the hero has been interacted with. Typographic treatment is the display
// face at display size, not a font-mono inline span echoing the value.
export function ClosingCTA({ isResale, totals }: ClosingCTAProps) {
  return (
    <section id="closing-cta" className="bg-[#0E1412] px-4 py-24 text-white sm:px-8 lg:px-14">
      <div className="mx-auto max-w-3xl text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#6EC9BE]">
          {isResale ? "Showing verified resale pricing" : "Showing new retail pricing"}
        </p>

        <h2
          className="mt-4 text-4xl tracking-[-0.02em] sm:text-5xl"
          style={{ fontFamily: "var(--font-display-wide)", fontWeight: 800 }}
        >
          <AnimatedNumber
            value={isResale ? totals.totalSaved : 0}
            format={formatUSD}
            className="tabular-nums text-[#6EC9BE]"
          />{" "}
          kept in your pocket
        </h2>

        <p className={`mx-auto mt-4 text-[16px] font-normal leading-[1.6] text-zinc-300 ${PROSE_WIDTH_CTA}`}>
          {isResale
            ? "That's three graded picks, certificate included, for less than one of them costs new."
            : "Flip the switch above and this line fills in — it's the gap between retail and repick's verified price."}
        </p>

        <a
          href="#top"
          className={`mt-7 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-[#0C7C72] px-6 py-3 text-sm font-extrabold text-white ${FOCUS_RING}`}
        >
          Open today&apos;s graded picks
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
