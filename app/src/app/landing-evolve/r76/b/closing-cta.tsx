"use client";

import { ArrowRight } from "lucide-react";
import { discountPercent, getListing, trustTier } from "./data";

type ClosingCTAProps = {
  selectedId: string;
};

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA]";

/**
 * Closes on whichever listing is live in state right now — the graph node, the ledger row,
 * wherever it was last changed. The default listing already carries real numbers here too, so
 * there's no placeholder state to fall back on if a visitor never touches either control.
 */
export default function ClosingCTA({ selectedId }: ClosingCTAProps) {
  const listing = getListing(selectedId);
  const discount = discountPercent(listing);
  const tier = trustTier(listing.trustWeight);

  return (
    <section id="claim-watch" className="border-t border-zinc-200 bg-[#FAFAF9] py-24">
      <div className="mx-auto w-full max-w-[1180px] px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="min-w-0 max-w-xl">
            <p
              style={{ letterSpacing: "0.28em" }}
              className="text-xs font-semibold uppercase text-[#4338CA]"
            >
              {listing.name}, your selection
            </p>
            <h2
              style={{ fontFamily: "var(--font-display-wide)" }}
              className="mt-4 text-[clamp(1.9rem,4.4vw,3rem)] font-extrabold leading-[1.08] tracking-[-0.02em] text-zinc-900"
            >
              Trust-verified: {listing.name}, {listing.matchPercent}% match.
            </h2>
            <p className="mt-5 max-w-[32rem] text-[17px] font-normal leading-[1.6] text-zinc-700">
              That&rsquo;s the exact watch you last selected above, graded {listing.conditionGrade}
              {" "}and {tier.toLowerCase()} at {listing.trustWeight}/100 — not a rounded headline
              number. Pick a different node or row and this whole section follows.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#trust-ledger"
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#6E56CF] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#5A3FB8] ${FOCUS_RING}`}
              >
                Claim the {listing.name}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="#trust-ledger"
                className={`text-sm font-semibold text-zinc-600 underline decoration-zinc-300 underline-offset-4 transition-colors hover:text-zinc-900 ${FOCUS_RING}`}
              >
                Pick a different watch
              </a>
            </div>
          </div>

          <div className="min-w-0 rounded-2xl border border-zinc-200 bg-white p-6">
            <p
              style={{ letterSpacing: "0.16em" }}
              className="text-xs font-semibold uppercase text-zinc-600"
            >
              {listing.name} · at a glance
            </p>
            <dl className="mt-4 grid grid-cols-2 gap-5">
              <div>
                <dt
                  style={{ letterSpacing: "0.12em" }}
                  className="text-xs font-semibold uppercase text-zinc-600"
                >
                  Match
                </dt>
                <dd className="mt-1 text-2xl font-extrabold tabular-nums text-zinc-900">
                  {listing.matchPercent}%
                </dd>
              </div>
              <div>
                <dt
                  style={{ letterSpacing: "0.12em" }}
                  className="text-xs font-semibold uppercase text-zinc-600"
                >
                  Condition
                </dt>
                <dd className="mt-1 text-2xl font-extrabold tabular-nums text-zinc-900">
                  {listing.conditionGrade}
                </dd>
              </div>
              <div>
                <dt
                  style={{ letterSpacing: "0.12em" }}
                  className="text-xs font-semibold uppercase text-zinc-600"
                >
                  Discount
                </dt>
                <dd className="mt-1 text-2xl font-extrabold tabular-nums text-zinc-900">
                  {discount}%
                </dd>
              </div>
              <div>
                <dt
                  style={{ letterSpacing: "0.12em" }}
                  className="text-xs font-semibold uppercase text-zinc-600"
                >
                  Trust weight
                </dt>
                <dd className="mt-1 text-2xl font-extrabold tabular-nums text-zinc-900">
                  {listing.trustWeight}
                  <span className="ml-1.5 text-xs font-semibold text-zinc-600">/100</span>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
