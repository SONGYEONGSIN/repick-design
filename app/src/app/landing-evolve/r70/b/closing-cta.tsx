"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { HubTotals } from "./data";
import { formatUsd } from "./data";
import { Reveal } from "./reveal";
import { ACCENT, EYEBROW, FOCUS_RING, INK, ON_ACCENT_TEXT, PROSE_WIDTH_CTA } from "./tokens";

interface ClosingCtaProps {
  totals: HubTotals;
}

// This section restates the same `HubTotals` the hero and the value section already computed —
// never a second, hand-typed number. Switch hubs above and this sentence changes with everything
// else on the page, down to the closing line.
export function ClosingCta({ totals }: ClosingCtaProps) {
  const reduce = useReducedMotion();
  const { hub, totalStock, totalSavings } = totals;

  return (
    <section className="bg-white px-4 py-24 sm:px-8 sm:py-28 lg:px-14">
      <div className="mx-auto max-w-6xl rounded-3xl border border-zinc-200 px-6 py-14 sm:px-14 sm:py-16">
        <Reveal>
          <p className={EYEBROW} style={{ color: ACCENT }}>
            Still set to {hub.name}
          </p>

          <AnimatePresence mode="wait">
            <motion.h2
              key={hub.id}
              initial={reduce ? undefined : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="mt-3 text-[clamp(1.7rem,1rem+2.6vw,2.6rem)] font-extrabold leading-[1.1]"
              style={{ color: INK }}
            >
              {totalStock} verified pieces are on the floor there now, worth {formatUsd(totalSavings)} more if you drive over for them.
            </motion.h2>
          </AnimatePresence>

          <p className={`mt-4 text-[16px] font-normal leading-[1.6] text-zinc-600 ${PROSE_WIDTH_CTA}`}>
            That number is this page&apos;s live total for {hub.name}, not a fixed figure — pick a
            different hub above and this line, and the four cards above it, update with it.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <a
              href="#product-grid"
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-5 py-2.5 text-sm font-extrabold ${FOCUS_RING}`}
              style={{ backgroundColor: ACCENT, color: ON_ACCENT_TEXT }}
            >
              Reserve a pickup slot at {hub.name}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <span className="text-xs font-normal text-zinc-500">No freight quote, no middle step.</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
