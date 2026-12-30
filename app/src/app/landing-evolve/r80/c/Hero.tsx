"use client";

import { ArrowRight } from "lucide-react";
import type { Aggregate, Listing } from "./data";
import { VerifyCard } from "./VerifyCard";
import { ACCENT, ACCENT_TINT, BORDER, FOCUS_RING, MUTED, PROSE_LG, SURFACE } from "./tokens";

/**
 * The hero's own proof surface: the 6-card verification grid and the always-visible aggregate
 * panel both live inside this component, in the same section as the headline — not pushed down
 * into a separate component below the fold.
 */
export function Hero({
  listings,
  revealedIds,
  onReveal,
  aggregate,
}: {
  listings: Listing[];
  revealedIds: ReadonlySet<string>;
  onReveal: (id: string) => void;
  aggregate: Aggregate;
}) {
  const progressPct = Math.round((aggregate.count / aggregate.total) * 100);

  return (
    <section id="verify" className="relative px-6 pt-14 pb-20 sm:px-10 lg:px-16 lg:pt-20 lg:pb-28">
      <div className="mx-auto grid max-w-[1400px] grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Left: headline */}
        <div className="min-w-0 lg:col-span-5">
          <p
            className="text-xs font-semibold uppercase text-white"
            style={{ letterSpacing: "0.28em", color: ACCENT_TINT }}
          >
            AI condition verification
          </p>

          <h1
            className="mt-5 text-[clamp(2.4rem,6.6vw,4.2rem)] font-extrabold leading-[1.04] tracking-[-0.02em] text-white"
            style={{ fontFamily: "var(--font-display-wide)" }}
          >
            See what we check before you get paid.
          </h1>

          <p className={`mt-6 ${PROSE_LG} text-lg font-normal leading-[1.6]`} style={{ color: MUTED }}>
            Six real listings sit below, still unverified. Tap any of them to reveal its
            before-and-after condition shots, its AI grade, and its authentication check — reveal
            as many as you like, in any order.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <a
              href="#sell"
              className={`inline-flex min-h-11 items-center gap-2 rounded-full px-6 text-sm font-semibold text-white transition-colors motion-reduce:transition-none ${FOCUS_RING}`}
              style={{ backgroundColor: ACCENT }}
            >
              List your first item
              <ArrowRight className="size-4" aria-hidden="true" />
            </a>
            <span className="text-sm font-normal" style={{ color: MUTED }}>
              No account needed to try the six listings below.
            </span>
          </div>
        </div>

        {/* Right: the device — aggregate panel + 6-card reveal grid */}
        <div className="min-w-0 lg:col-span-7">
          <div className="rounded-2xl p-5 sm:p-6" style={{ backgroundColor: SURFACE, border: `1px solid ${BORDER}` }}>
            <div className="flex items-center justify-between gap-3">
              <p
                className="text-xs font-semibold uppercase"
                style={{ color: MUTED, letterSpacing: "0.16em" }}
              >
                Live verification tally
              </p>
              <p className="font-mono text-xs tabular-nums" style={{ color: MUTED }}>
                6 listings total
              </p>
            </div>

            <div
              aria-live="polite"
              aria-atomic="true"
              className="mt-4 grid grid-cols-3 gap-3 border-b pb-5"
              style={{ borderColor: BORDER }}
            >
              <div>
                <p className="text-xs font-normal" style={{ color: MUTED }}>
                  Verified
                </p>
                <p className="mt-1 text-xl font-extrabold tabular-nums text-white sm:text-2xl">
                  {aggregate.count} <span className="text-sm font-normal" style={{ color: MUTED }}>/ {aggregate.total}</span>
                </p>
              </div>
              <div>
                <p className="text-xs font-normal" style={{ color: MUTED }}>
                  Avg. grade
                </p>
                <p className="mt-1 text-xl font-extrabold tabular-nums text-white sm:text-2xl">
                  {aggregate.averageGrade !== null ? aggregate.averageGrade.toFixed(2) : "—"}
                  {aggregate.averageGrade !== null && (
                    <span className="text-sm font-normal" style={{ color: MUTED }}> /4.0</span>
                  )}
                </p>
              </div>
              <div>
                <p className="text-xs font-normal" style={{ color: MUTED }}>
                  Potential payout
                </p>
                <p className="mt-1 text-xl font-extrabold tabular-nums text-white sm:text-2xl">
                  {aggregate.count === 0 ? "—" : `$${aggregate.totalPayout.toLocaleString("en-US")}`}
                </p>
              </div>
            </div>

            <div className="mt-4">
              <div
                className="h-1.5 w-full overflow-hidden rounded-full"
                style={{ backgroundColor: BORDER }}
                role="progressbar"
                aria-valuenow={aggregate.count}
                aria-valuemin={0}
                aria-valuemax={aggregate.total}
                aria-label={`${aggregate.count} of ${aggregate.total} listings verified`}
              >
                <div
                  className="h-full w-full origin-left rounded-full transition-transform duration-300 ease-out motion-reduce:transition-none"
                  style={{ transform: `scaleX(${progressPct / 100})`, backgroundColor: ACCENT }}
                />
              </div>
            </div>

            <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {listings.map((item) => (
                <VerifyCard
                  key={item.id}
                  item={item}
                  revealed={revealedIds.has(item.id)}
                  onReveal={onReveal}
                />
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
