"use client";

import { ArrowRight } from "lucide-react";
import type { ConditionMatch } from "./conditionMatch";
import { SELLER_ASKING_PRICE, formatUsd } from "./conditionMatch";

/**
 * The closing summary reads straight from the SAME `match` object the Hero
 * computed from the divider position the person actually left it at — it
 * is never a hardcoded number that happens to sit near the slider. Move
 * the divider, scroll down, and this sentence (and the price inside it)
 * changes with it.
 */
export function ClosingCTA({ match }: { match: ConditionMatch }) {
  const adjusted = match.price < SELLER_ASKING_PRICE;

  return (
    <section id="closing-cta" className="bg-[#0e0e13] px-4 py-24 sm:px-6 lg:px-10 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <p className="text-[11px] font-semibold tracking-[0.28em] text-[#B6A6F0]">YOUR VERIFICATION, SO FAR</p>

        <h2 className="mt-3 max-w-2xl text-2xl font-extrabold tracking-[-0.02em] text-white sm:text-3xl lg:text-4xl">
          You left that jacket at a {match.score}% condition match.
        </h2>

        <p className="mt-3 max-w-[480px] text-base leading-[1.6] text-[#C7C6D1]">
          At the divider position you set above, repick&apos;s inspection reads as{" "}
          <span className="font-semibold text-white">{match.grade}</span> — {match.label.replace(/^Verified:\s*/, "").toLowerCase()}{" "}
          {adjusted ? (
            <>
              Asking price adjusted from {formatUsd(SELLER_ASKING_PRICE)} down to{" "}
              <span className="tabular-nums font-semibold text-white">{formatUsd(match.price)}</span>.
            </>
          ) : (
            <>No price change — it checks out exactly as claimed.</>
          )}
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
          <a
            href="#listings"
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#6E56CF] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#7c63e3] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-[#B6A6F0]"
          >
            Browse today&apos;s verified matches
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </a>
          <span className="text-[13px] text-[#A1A1AA]">
            Every item re-photographed and graded before it ships.
          </span>
        </div>
      </div>
    </section>
  );
}
