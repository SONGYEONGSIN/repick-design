"use client";

import { ShieldCheck } from "lucide-react";
import type { TierlineState } from "./data";
import { RESERVE_TIERS, formatCurrency } from "./data";
import { Reveal } from "./reveal";
import { EYEBROW, HEADING_TRACKING, PROSE_16, ROSE, ROSE_BRIGHT } from "./tokens";

/** 3rd beat — the fixed thresholds on the left, the live read-out of the current bid on the
 *  right. Both panels trace back to the one `computeTierline` call made in the page client. */
export function Value({ state }: { state: TierlineState }) {
  return (
    <section id="value" className="border-b border-zinc-900 px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1fr] lg:gap-14">
          <Reveal>
            <p className={`${EYEBROW} text-zinc-400`}>Why the number moves you, not a dial</p>
            <h2 className={`mt-3 text-3xl font-extrabold text-white sm:text-4xl ${HEADING_TRACKING}`}>
              Four flat thresholds, set once for every bidder
            </h2>
            <p className={`mt-4 ${PROSE_16} text-base leading-[1.6] text-zinc-400`}>
              The ladder doesn&apos;t bend to flatter a bid. It&apos;s the same four dollar
              amounts for everyone on this listing — your stepper just tells you, instantly,
              which rung a given number actually reaches.
            </p>
            <dl className="mt-6 space-y-3">
              {RESERVE_TIERS.map((tier) => (
                <div
                  key={tier.id}
                  className="flex items-center justify-between gap-4 rounded-lg border border-zinc-800 p-3"
                >
                  <dt className="flex items-center gap-2 text-sm font-semibold text-white">
                    <ShieldCheck aria-hidden className="h-3.5 w-3.5" style={{ color: ROSE_BRIGHT }} />
                    {tier.label}
                  </dt>
                  <dd className="text-right text-xs text-zinc-400">
                    <span className="tabular-nums text-white">{formatCurrency(tier.threshold)}</span>
                    <span className="ml-2">{tier.callOrder}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal delay={80}>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950/60 p-5 sm:p-6">
              <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
                Your number, broken down
              </p>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-zinc-800">
                <div
                  className="h-full rounded-full transition-[width] duration-200 ease-out"
                  style={{ width: `${state.probability}%`, backgroundColor: ROSE }}
                />
              </div>
              <p className="mt-1.5 text-xs tabular-nums text-zinc-400">
                {state.probability}% estimated chance of winning the call
              </p>

              <dl className="mt-5 space-y-2.5 border-t border-zinc-800 pt-4 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-zinc-400">Current standby bid</dt>
                  <dd className="tabular-nums text-white">{formatCurrency(state.bid)}</dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-zinc-400">Tier this clears</dt>
                  <dd className="tabular-nums text-white">
                    {state.tier ? state.tier.label : "None yet"}
                  </dd>
                </div>
                <div className="flex items-center justify-between border-t border-zinc-800 pt-2.5 text-base font-semibold">
                  <dt className="text-white">Distance to next tier</dt>
                  <dd className="tabular-nums" style={{ color: ROSE_BRIGHT }}>
                    {state.nextTier
                      ? formatCurrency(state.nextTier.threshold - state.bid)
                      : "Already at the top"}
                  </dd>
                </div>
              </dl>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
