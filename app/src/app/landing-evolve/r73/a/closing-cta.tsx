import { ArrowRight } from "lucide-react";
import { LOT_ID, TOTAL_POOL, type DecayTier } from "./data";

type Props = { tier: DecayTier };

/**
 * `tier` arrives as the exact object the visitor left the slider on above — nothing here
 * is re-derived or re-guessed. If they never touched the control it is still tier index 0, the
 * same default the hero's math implicitly assumes, so the page never contradicts itself.
 */
export default function ClosingCTA({ tier }: Props) {
  return (
    <section className="bg-[#0B0B0F] py-16 lg:py-24">
      <div className="mx-auto w-full max-w-[1180px] px-6 lg:px-10">
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 lg:p-14">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-400">
                Closing
              </p>
              <h2
                style={{ fontFamily: "var(--font-display-grotesk)" }}
                className="mt-3 max-w-lg text-[2rem] font-extrabold leading-[1.1] tracking-[-0.02em] text-white lg:text-[clamp(2.5rem,4vw,3.75rem)]"
              >
                Your tier is holding — for now.
              </h2>
              <p className="mt-4 max-w-[493px] text-base leading-[1.6] text-zinc-400">
                Whatever you left the {LOT_ID} slider on carries through to checkout untouched —
                no re-pricing, no surprise tier change once you commit.
              </p>
            </div>

            <div className="min-w-0 rounded-2xl border border-amber-700/40 bg-amber-700/10 p-5">
              <p
                aria-live="polite"
                className="text-sm leading-[1.6] text-zinc-400"
              >
                Your locked summary:{" "}
                <span className="font-semibold text-white">{tier.tierName}</span>
                {" \u00b7 "}
                <span className="font-extrabold tabular-nums text-white">${tier.price}</span>
                {" \u00b7 "}
                <span className="font-semibold tabular-nums text-amber-400">
                  {tier.discountPct}% below new
                </span>
                {" \u00b7 "}
                <span className="tabular-nums">
                  {tier.remaining} of {TOTAL_POOL} left
                </span>
              </p>

              <a
                href="#value-decay"
                className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-amber-700 px-6 text-sm font-semibold text-white outline-offset-2 transition-colors hover:bg-amber-800 focus-visible:outline-2 focus-visible:outline-amber-400"
              >
                Claim this tier
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <p className="mt-3 text-center text-xs text-zinc-400">
                Or{" "}
                <a
                  href="#value-decay"
                  className="rounded underline decoration-white/30 underline-offset-2 outline-offset-2 hover:text-white focus-visible:outline-2 focus-visible:outline-amber-400"
                >
                  browse the rest of Lot 014
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
