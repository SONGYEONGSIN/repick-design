"use client";

import { Package, Timer, TrendingDown } from "lucide-react";
import { BASE_NEW_PRICE, DECAY_TIERS, LOT_ID, LOT_ITEM_NAME, TOTAL_POOL, type DecayTier } from "./data";

type Props = {
  tierIndex: number;
  tier: DecayTier;
  onChange: (index: number) => void;
};

/**
 * This is the one control on the page that the brief means by "manipulation = perceived value":
 * dragging it recomputes the price panel and the inventory grid in the same render, from the same
 * tier object, and that tier is lifted to the page shell so the closing section reads the identical
 * value rather than a number of its own.
 */
export default function ValueDecay({ tierIndex, tier, onChange }: Props) {
  const claimed = TOTAL_POOL - tier.remaining;

  return (
    <section id="value-decay" className="border-b border-white/10 bg-[#0B0B0F] py-16 lg:py-24">
      <div className="mx-auto w-full max-w-[1180px] px-6 lg:px-10">
        <div className="flex items-start gap-4">
          <span
            aria-hidden="true"
            className="hidden select-none text-[4rem] font-normal leading-none text-zinc-400 sm:block sm:text-[5rem]"
          >
            02
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
              Price decays, proof doesn&apos;t
            </p>
            <h2 className="mt-2 max-w-2xl text-2xl font-extrabold tracking-[-0.02em] text-white lg:text-3xl">
              Scrub the {LOT_ID} countdown yourself.
            </h2>
            <p className="mt-3 max-w-[493px] text-base leading-[1.6] text-zinc-400">
              Every open {LOT_ID} listing of the {LOT_ITEM_NAME} decays on the same 72-hour
              schedule. Drag the window below to see exactly what price and what&apos;s left at
              each step — the same numbers follow you to checkout.
            </p>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Control */}
          <div className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
              <Timer className="h-4 w-4 text-amber-400" aria-hidden="true" />
              Offer window
            </div>
            <p className="mt-3 text-sm font-semibold tabular-nums text-white">{tier.windowLabel}</p>
            <p className="text-xs text-zinc-400">{tier.tierName}</p>

            <label htmlFor="decay-range" className="mt-5 block text-xs text-zinc-400">
              Drag to preview any point in the 72-hour window
            </label>
            <input
              id="decay-range"
              type="range"
              min={0}
              max={DECAY_TIERS.length - 1}
              step={1}
              value={tierIndex}
              onChange={(event) => onChange(Number(event.target.value))}
              aria-valuetext={`${tier.windowLabel}, ${tier.tierName}, $${tier.price}, ${tier.remaining} of ${TOTAL_POOL} left`}
              className="mt-2 h-6 w-full min-h-[24px] cursor-pointer accent-amber-700 outline-offset-2 focus-visible:outline-2 focus-visible:outline-amber-400"
            />
            <div className="mt-1 flex justify-between text-[11px] tabular-nums text-zinc-400">
              <span>0h</span>
              <span>72h</span>
            </div>

            <div className="mt-5 flex flex-wrap gap-1.5">
              {DECAY_TIERS.map((t, i) => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={i === tierIndex}
                  aria-label={`Jump to tier ${i + 1}, ${t.tierName}`}
                  onClick={() => onChange(i)}
                  className={`min-h-[24px] rounded-full border px-2.5 py-1 text-[11px] font-semibold outline-offset-2 focus-visible:outline-2 focus-visible:outline-amber-400 ${
                    i === tierIndex
                      ? "border-amber-700 bg-amber-700 text-white"
                      : "border-white/15 text-zinc-400 hover:text-white"
                  }`}
                >
                  Tier {i + 1}
                </button>
              ))}
            </div>
          </div>

          {/* Price */}
          <div className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
              <TrendingDown className="h-4 w-4 text-amber-400" aria-hidden="true" />
              Current price
            </div>
            <div aria-live="polite" className="mt-3">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-extrabold tabular-nums text-white">
                  ${tier.price}
                </span>
                <span className="text-sm tabular-nums text-zinc-400 line-through">
                  ${BASE_NEW_PRICE}
                </span>
              </div>
              <p className="mt-1 text-sm font-semibold tabular-nums text-amber-400">
                {tier.discountPct}% below new
              </p>
              <p className="mt-3 text-[11px] tabular-nums tracking-[0.12em] text-zinc-400">
                ${BASE_NEW_PRICE} {"\u00d7"} {tier.multiplier.toFixed(2)} {"\u2192"} ${tier.price}
              </p>
            </div>
          </div>

          {/* Inventory */}
          <div className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
              <Package className="h-4 w-4 text-amber-400" aria-hidden="true" />
              Pool remaining
            </div>
            <p aria-live="polite" className="mt-3 text-sm text-zinc-400">
              <span className="text-2xl font-extrabold tabular-nums text-white">
                {tier.remaining}
              </span>{" "}
              of {TOTAL_POOL} left in {LOT_ID}
            </p>
            <ul
              role="list"
              aria-hidden="true"
              className="mt-4 grid grid-cols-8 gap-1.5"
            >
              {Array.from({ length: TOTAL_POOL }).map((_, i) => (
                <li
                  key={i}
                  className={`aspect-square rounded-[3px] ${
                    i < claimed ? "bg-white/10" : "bg-amber-700"
                  }`}
                />
              ))}
            </ul>
            <p className="mt-3 text-[11px] text-zinc-400">
              {claimed} claimed &middot; {tier.remaining} open
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
