"use client";

import type { TrayTotals } from "./data";
import { formatUsd } from "./data";
import { Reveal } from "./reveal";
import { ACCENT, EYEBROW, INK, MUTED_TEXT, PROSE_WIDTH_VALUE_INTRO, SURFACE } from "./tokens";

interface ValueSplitProps {
  totals: TrayTotals;
}

// Three pillars make the page's "3-way split" section. The third one reads straight off the same
// `TrayTotals` the hero's tray and the closing section use — it's prose here instead of a second
// widget, but the number inside it is never typed by hand, so it can't quietly fall out of sync
// with whatever got swiped above.
export function ValueSplit({ totals }: ValueSplitProps) {
  const { keptCount, combinedPrice, totalSavings } = totals;

  return (
    <section className="px-4 py-24 sm:px-8 sm:py-28 lg:px-14" style={{ backgroundColor: SURFACE }}>
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className={EYEBROW} style={{ color: ACCENT }}>
            Why the swipe, not a filter form
          </p>
          <h2 className="mt-2 text-[26px] font-extrabold leading-tight sm:text-[30px]" style={{ color: INK }}>
            Three things a filter form can&apos;t show you
          </h2>
          <p className={`mt-3 text-[16px] font-normal leading-[1.6] ${MUTED_TEXT} ${PROSE_WIDTH_VALUE_INTRO}`}>
            Filtering narrows a list. Deciding on one piece at a time, and watching what that
            decision is worth as you go, is a different thing — that&apos;s the gap this page is
            actually testing.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-10 sm:grid-cols-3 sm:gap-6">
          <Pillar folio="01" label="Graded before you see it" delay={0}>
            A specialist re-checks every seller&apos;s claim at intake — the grade on each card is
            repick&apos;s own call, not a copy-pasted listing description.
          </Pillar>

          <Pillar folio="02" label="Discount shown, not promised" delay={0.08}>
            The percent off retail on every card is computed from the two real prices, right there
            on the card — nothing to click through to find out if the deal is actually real.
          </Pillar>

          <Pillar folio="03" label="Your total, right now" delay={0.16}>
            {keptCount === 0
              ? "Swipe or tap through the deck above and this line fills in with your own running total — it starts at zero, same as the tray."
              : `${keptCount} kept so far, ${formatUsd(combinedPrice)} combined, ${formatUsd(totalSavings)} under retail — pulled from the exact same tray you were just looking at, not a separate guess.`}
          </Pillar>
        </div>
      </div>
    </section>
  );
}

function Pillar({ folio, label, delay, children }: { folio: string; label: string; delay: number; children: string }) {
  return (
    <Reveal delay={delay} className="relative rounded-2xl border border-zinc-200 bg-white p-6">
      <span aria-hidden="true" className="absolute right-5 top-5 text-xs font-normal tracking-[0.16em] text-zinc-500">
        {folio}
      </span>
      <p className="pr-8 text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">{label}</p>
      <p className={`mt-3 max-w-[280px] text-[14px] font-normal leading-[1.6] ${MUTED_TEXT}`}>{children}</p>
    </Reveal>
  );
}
