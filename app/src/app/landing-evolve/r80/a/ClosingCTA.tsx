"use client";

import { ArrowRight, Sparkles } from "lucide-react";
import { discountLabel, listing, speedLabel, type PadEstimate } from "./data";
import { Reveal } from "./Reveal";

export function ClosingCTA({ estimate }: { estimate: PadEstimate }) {
  return (
    <section id="closing" className="border-t border-white/10 bg-[#0B0B0F] py-24">
      <div className="mx-auto max-w-[1180px] px-6 md:px-10">
        <Reveal className="max-w-[640px]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A3E635]">
            Closing offer
          </p>
          <h2 className="mt-3 text-[clamp(2rem,1.6rem+2vw,3.25rem)] font-extrabold leading-[1.02] tracking-[-0.02em] text-white">
            Your trade-off is already priced.
          </h2>
          <p className="mt-5 max-w-[500px] text-[17px] leading-[1.6] text-white/60">
            Right now the pad is set to{" "}
            <span className="font-semibold text-white">{speedLabel(estimate.x)}</span> and{" "}
            <span className="font-semibold text-white">{discountLabel(estimate.y)}</span> —
            which means this {listing.name.toLowerCase()} is listed at{" "}
            <span className="tabular-nums font-semibold text-white">
              ${estimate.listingPrice}
            </span>
            , estimated to sell in{" "}
            <span className="tabular-nums font-semibold text-white">
              {estimate.daysToSell} days
            </span>{" "}
            for a net payout of{" "}
            <span className="tabular-nums font-semibold text-[#A3E635]">
              ${estimate.netPayout}
            </span>
            . Drag the pad above and this sentence changes with it.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href="#preview"
              className="inline-flex items-center gap-2 rounded-full bg-[#A3E635] px-6 py-3.5 text-[15px] font-semibold text-[#0B0B0F] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              List at this price
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
