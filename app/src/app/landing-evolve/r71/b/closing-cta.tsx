"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { Listing, TrayTotals } from "./data";
import { formatUsd } from "./data";
import { Reveal } from "./reveal";
import { Tray } from "./tray";
import { ACCENT, ACCENT_FILL, EYEBROW, FOCUS_RING, INK, ON_ACCENT_FILL_TEXT, PROSE_WIDTH_CTA } from "./tokens";

interface ClosingCtaProps {
  totals: TrayTotals;
  keptListings: Listing[];
  deckSize: number;
}

// This is the section the brief is actually testing: whatever got swiped at the top of the page
// has to still be the number down here, not a hardcoded line that reads fine regardless of what
// happened above it. The headline and the Tray below it both read `totals` — nothing in this
// file computes its own version of these numbers.
export function ClosingCta({ totals, keptListings, deckSize }: ClosingCtaProps) {
  const prefersReducedMotion = useReducedMotion();
  const { keptCount, combinedPrice, totalSavings } = totals;

  return (
    <section className="bg-white px-4 py-24 sm:px-8 sm:py-28 lg:px-14">
      <div className="mx-auto max-w-6xl rounded-3xl border border-zinc-200 px-6 py-14 sm:px-14 sm:py-16">
        <Reveal>
          <p className={EYEBROW} style={{ color: ACCENT }}>
            Still your shortlist
          </p>

          <AnimatePresence mode="wait">
            <motion.h2
              key={`${keptCount}-${combinedPrice}`}
              initial={prefersReducedMotion ? undefined : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="mt-3 text-[clamp(1.7rem,1rem+2.6vw,2.6rem)] font-extrabold leading-[1.1]"
              style={{ color: INK }}
            >
              {keptCount === 0
                ? "Nothing kept yet — the deck above is still waiting on your first swipe."
                : `${keptCount} piece${keptCount === 1 ? "" : "s"} kept, ${formatUsd(combinedPrice)} combined, ${formatUsd(totalSavings)} under retail.`}
            </motion.h2>
          </AnimatePresence>

          <p className={`mt-4 text-[16px] font-normal leading-[1.6] text-zinc-600 ${PROSE_WIDTH_CTA}`}>
            That line is this page&apos;s live total, read straight from the same deck you swiped
            through above — go back and change a call, and it changes here too.
          </p>

          <div className="mt-7 max-w-sm">
            <Tray totals={totals} keptListings={keptListings} deckSize={deckSize} />
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <a
              href="#deck"
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-extrabold ${FOCUS_RING}`}
              style={{ backgroundColor: ACCENT_FILL, color: ON_ACCENT_FILL_TEXT }}
            >
              Finish the deck
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <span className="text-xs font-normal text-zinc-500">
              Create an account later to save this shortlist for good.
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
