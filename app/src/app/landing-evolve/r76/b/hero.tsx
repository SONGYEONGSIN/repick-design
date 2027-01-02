"use client";

import { ArrowRight } from "lucide-react";
import TrustGraph from "./trust-graph";
import TrustDetail from "./trust-detail";
import { AVG_TRUST_WEIGHT, CATEGORY_LABEL, SELLER } from "./data";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA]";

type HeroProps = {
  selectedId: string;
  onSelect: (id: string) => void;
};

/**
 * The route's one h1 and its proof device share this fold — the graph and the badge-bearing
 * panel it feeds both sit inside this component's own return, not a section mounted after it.
 */
export default function Hero({ selectedId, onSelect }: HeroProps) {
  return (
    <section className="border-b border-zinc-200 bg-[#FAFAF9] pt-10 pb-12 sm:pt-14 sm:pb-14 lg:pt-12 lg:pb-16">
      <div className="mx-auto grid w-full max-w-[1180px] grid-cols-1 gap-10 px-6 lg:grid-cols-[1.08fr_0.92fr] lg:items-start lg:gap-12 lg:px-10">
        <div className="min-w-0 lg:pt-2">
          <p
            style={{ letterSpacing: "0.28em" }}
            className="text-xs font-semibold uppercase text-[#4338CA]"
          >
            One seller, mapped by trust
          </p>

          <h1
            style={{ fontFamily: "var(--font-display-wide)" }}
            className="mt-4 max-w-xl text-[clamp(2.3rem,5.6vw,3.9rem)] font-extrabold leading-[1.04] tracking-[-0.02em] text-zinc-900"
          >
            Pick a listing.
            <br className="hidden lg:block" /> See exactly what was{" "}
            <span className="lg:hidden">checked</span>
            <span className="hidden lg:inline">checked for it</span>.
          </h1>

          <p className="mt-5 max-w-[33rem] text-[17px] font-normal leading-[1.6] text-zinc-700">
            {CATEGORY_LABEL}. {SELLER.name} lists five watches right now, and each one connects
            back by a line whose thickness is its trust weight — how many real checks that exact
            listing has passed. Select any watch in the network and the panel below opens its
            full breakdown: match, condition, verification, price, and the checklist behind the
            number.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <a
              href="#trust-ledger"
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#6E56CF] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#5A3FB8] ${FOCUS_RING}`}
            >
              Browse the full ledger
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <span className="text-sm font-normal text-zinc-500">
              Average trust weight across this seller&rsquo;s five listings:{" "}
              <span className="tabular-nums font-semibold text-zinc-700">
                {AVG_TRUST_WEIGHT}/100
              </span>
            </span>
          </div>
        </div>

        <div className="min-w-0">
          <TrustGraph selectedId={selectedId} onSelect={onSelect} />
          <p className="mt-2 text-center text-xs font-normal text-zinc-500">
            Fig. 1 — {SELLER.name}&rsquo;s network. Thicker, darker lines mean more checks passed.
          </p>
          <TrustDetail selectedId={selectedId} />
        </div>
      </div>
    </section>
  );
}
