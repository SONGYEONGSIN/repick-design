"use client";

import { Gem, Scale, ShieldCheck } from "lucide-react";
import type { Comparison } from "./data";
import { Reveal } from "./Reveal";

function summaryCopy(comparison: Comparison) {
  if (comparison.mode === "pair") {
    return {
      heading: `Comparing 2 pinned listings`,
      body: (
        <>
          <span className="font-semibold text-[#0B0D10]">
            {comparison.winner.name}
          </span>{" "}
          wins{" "}
          <span className="tabular-nums font-semibold text-[#0B0D10]">
            {comparison.winnerRowCount}
          </span>{" "}
          of 4 specs and carries a{" "}
          <span className="tabular-nums font-semibold text-[#0B0D10]">
            ${comparison.margin}
          </span>{" "}
          bigger resale margin than{" "}
          <span className="font-semibold text-[#0B0D10]">
            {comparison.loser?.name}
          </span>
          .
        </>
      ),
    };
  }
  if (comparison.mode === "single") {
    return {
      heading: `Comparing 1 of 2 pinned listings`,
      body: (
        <>
          <span className="font-semibold text-[#0B0D10]">
            {comparison.winner.name}
          </span>{" "}
          is pinned with a projected{" "}
          <span className="tabular-nums font-semibold text-[#0B0D10]">
            ${comparison.margin}
          </span>{" "}
          resale margin. Pin one more listing above to see a head-to-head
          winner.
        </>
      ),
    };
  }
  return {
    heading: `Comparing 0 of 2 pinned listings`,
    body: (
      <>
        Showing our top AI match,{" "}
        <span className="font-semibold text-[#0B0D10]">
          {comparison.winner.name}
        </span>
        , with a{" "}
        <span className="tabular-nums font-semibold text-[#0B0D10]">
          ${comparison.margin}
        </span>{" "}
        projected resale margin. Pin two listings to compare.
      </>
    ),
  };
}

export function ValueSection({ comparison }: { comparison: Comparison }) {
  const summary = summaryCopy(comparison);

  return (
    <section id="value" className="bg-[#FAFAFA] py-24">
      <div className="mx-auto max-w-[1180px] px-6 md:px-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0369A1]">
          Why repick
        </p>
        <h2 className="mt-3 max-w-[640px] text-[clamp(1.75rem,1.4rem+1.6vw,2.5rem)] font-extrabold tracking-[-0.02em] text-[#0B0D10]">
          Three guarantees, one live comparison
        </h2>

        <div className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-3">
          <Reveal>
            <div className="flex h-full flex-col gap-3 rounded-3xl border border-[#E7E7E5] bg-white p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EAF6FC] text-[#0369A1]">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="text-[16px] font-extrabold tracking-[-0.02em] text-[#0B0D10]">
                Verified by humans
              </h3>
              <p className="text-[14px] leading-[1.6] text-[#3A3F45]">
                Every seller badge on this page comes from a manual hardware
                and material check, not a self-reported form.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div
              className="flex h-full flex-col gap-3 rounded-3xl border border-[#0284C7] bg-white p-6"
              aria-live="polite"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0284C7] text-[#0B0D10]">
                <Scale className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="text-[16px] font-extrabold tracking-[-0.02em] text-[#0B0D10]">
                {summary.heading}
              </h3>
              <p className="text-[14px] leading-[1.6] text-[#3A3F45]">
                {summary.body}
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.16}>
            <div className="flex h-full flex-col gap-3 rounded-3xl border border-[#E7E7E5] bg-white p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EAF6FC] text-[#0369A1]">
                <Gem className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="text-[16px] font-extrabold tracking-[-0.02em] text-[#0B0D10]">
                Resale-backed pricing
              </h3>
              <p className="text-[14px] leading-[1.6] text-[#3A3F45]">
                Listed prices are checked against the estimated resale value
                of comparable sold items, so the discount is never inflated.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
