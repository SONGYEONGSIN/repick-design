"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import type { Comparison } from "./data";
import { Reveal } from "./Reveal";

export function ClosingCTA({ comparison }: { comparison: Comparison }) {
  const { winner, mode } = comparison;

  const echo =
    mode === "pair" ? (
      <>
        Right now that&apos;s{" "}
        <span className="font-semibold text-[#0B0D10]">{winner.name}</span>{" "}
        at{" "}
        <span className="tabular-nums font-semibold text-[#0B0D10]">
          ${winner.price}
        </span>
        , a{" "}
        <span className="tabular-nums font-semibold text-[#0B0D10]">
          {winner.matchPercent}%
        </span>{" "}
        match and the winner of your pinned comparison.
      </>
    ) : mode === "single" ? (
      <>
        Right now that&apos;s{" "}
        <span className="font-semibold text-[#0B0D10]">{winner.name}</span>{" "}
        at{" "}
        <span className="tabular-nums font-semibold text-[#0B0D10]">
          ${winner.price}
        </span>
        , a{" "}
        <span className="tabular-nums font-semibold text-[#0B0D10]">
          {winner.matchPercent}%
        </span>{" "}
        match pinned above — pin one more to compare it against something.
      </>
    ) : (
      <>
        Right now that&apos;s{" "}
        <span className="font-semibold text-[#0B0D10]">{winner.name}</span>{" "}
        at{" "}
        <span className="tabular-nums font-semibold text-[#0B0D10]">
          ${winner.price}
        </span>
        , a{" "}
        <span className="tabular-nums font-semibold text-[#0B0D10]">
          {winner.matchPercent}%
        </span>{" "}
        match — our top AI pick while nothing is pinned yet.
      </>
    );

  return (
    <section id="closing" className="border-t border-[#E7E7E5] bg-[#FAFAFA] py-24">
      <div className="mx-auto max-w-[1180px] px-6 md:px-10">
        <Reveal className="max-w-[640px]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0369A1]">
            Closing offer
          </p>
          <h2 className="mt-3 text-[clamp(2rem,1.6rem+2vw,3.25rem)] font-extrabold leading-[1.02] tracking-[-0.02em] text-[#0B0D10]">
            Your comparison has a winner already.
          </h2>
          <p className="mt-5 max-w-[500px] text-[17px] leading-[1.6] text-[#3A3F45]">
            {echo}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#preview"
              className="inline-flex items-center gap-2 rounded-full bg-[#0B0D10] px-6 py-3.5 text-[15px] font-semibold text-white transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1]"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Claim {winner.name}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
