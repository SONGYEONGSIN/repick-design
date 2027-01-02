"use client";

import { ArrowUp } from "lucide-react";
import type { TierlineState } from "./data";
import { formatCurrency } from "./data";
import { Reveal } from "./reveal";
import { EYEBROW, FOCUS_RING, HEADING_TRACKING, ROSE } from "./tokens";

/** 5th beat — the headline and button copy below are built from live props every render, so this
 *  quotes whatever bid is currently set up in the hero, not a number fixed at build time. */
export function ClosingCta({ state }: { state: TierlineState }) {
  const headline = state.tier
    ? `At ${formatCurrency(state.bid)}, you're sitting in ${state.tier.label} with a ${state.probability}% shot.`
    : `At ${formatCurrency(state.bid)}, you haven't cleared a tier yet — ${state.probability}% chance as it stands.`;

  const buttonLabel = state.tier
    ? `Lock in ${formatCurrency(state.bid)} · ${state.tier.label} tier`
    : `Lock in ${formatCurrency(state.bid)} · no tier yet`;

  return (
    <section id="commit" className="px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <Reveal>
          <p className={`${EYEBROW} text-zinc-400`}>Ready to send it</p>
          <h2
            className={`mt-4 text-[clamp(24px,6.5vw,32px)] font-extrabold leading-[1.1] text-white lg:text-[38px] ${HEADING_TRACKING}`}
          >
            {headline}
          </h2>
          <p className="mt-3 text-sm text-zinc-400">
            This line reads your bid from the panel above — change it there and this sentence
            changes with it.
          </p>

          <button
            type="button"
            className={`mx-auto mt-6 block w-full max-w-sm rounded-lg px-4 py-3 text-sm font-semibold text-white ${FOCUS_RING}`}
            style={{ backgroundColor: ROSE }}
          >
            {buttonLabel}
          </button>

          <a
            href="#hero"
            className={`mt-6 inline-flex items-center gap-1.5 rounded-md px-2 py-2.5 text-[12px] font-semibold uppercase tracking-[0.12em] text-zinc-400 transition-colors duration-150 hover:text-white ${FOCUS_RING}`}
          >
            <ArrowUp aria-hidden className="h-3.5 w-3.5" />
            Change the bid
          </a>
        </Reveal>
      </div>
    </section>
  );
}
