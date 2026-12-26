import { ArrowRight, BadgeCheck, ShieldCheck } from "lucide-react";
import { HERO_PROOF_ITEMS } from "./data";

/**
 * The single h1 on this route lives here. Proof has to clear the fold with it — two matched
 * listings, each carrying its match score, condition grade, verification badge and discount — so
 * this component renders all of it itself rather than deferring any of it to the section below.
 */
export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-[#0B0B0F] pt-8 pb-8 sm:pt-14 sm:pb-14 lg:pt-28 lg:pb-24">
      <div className="mx-auto grid w-full max-w-[1180px] grid-cols-1 gap-7 px-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 lg:px-10">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-amber-400 sm:text-xs">
            Verified resale, AI-graded
          </p>

          <h1
            style={{ fontFamily: "var(--font-display-grotesk)" }}
            className="mt-3 max-w-xl text-[2.1rem] font-extrabold leading-[1.08] tracking-[-0.02em] text-white lg:mt-6 lg:text-[clamp(3rem,5vw,4.5rem)] lg:leading-[1.02]"
          >
            The resale market, finally graded.
          </h1>

          <p className="mt-4 max-w-[493px] text-base leading-[1.6] text-zinc-400 lg:mt-6">
            AI match-scoring, condition grading, and seller verification on every listing.
            <span className="hidden sm:inline">
              {" "}
              No two Grade A tags mean different things here.
            </span>
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4 lg:mt-9">
            <a
              href="#value-decay"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-amber-700 px-6 text-sm font-semibold text-white outline-offset-2 transition-colors hover:bg-amber-800 focus-visible:outline-2 focus-visible:outline-amber-400"
            >
              See today&apos;s matches
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <p className="text-xs text-zinc-400">No account needed to browse.</p>
          </div>
        </div>

        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
            Live matches right now
          </p>
          <ul className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-1 lg:gap-3" role="list">
            {HERO_PROOF_ITEMS.map((item) => (
              <li
                key={item.id}
                className="min-w-0 rounded-2xl border border-white/10 bg-white/[0.04] p-3 lg:p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="min-w-0 truncate text-sm font-semibold text-white">{item.name}</p>
                  <span className="shrink-0 rounded-full bg-amber-700 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-white">
                    {item.matchPct}% match
                  </span>
                </div>
                <p className="mt-1 truncate text-xs text-zinc-400">{item.specLine}</p>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-0.5 text-zinc-400">
                    <ShieldCheck className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                    Grade {item.grade}
                  </span>
                  {item.verified && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-0.5 text-zinc-400">
                      <BadgeCheck className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                      Verified seller
                    </span>
                  )}
                </div>

                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-base font-extrabold tabular-nums text-white">
                    ${item.price}
                  </span>
                  <span className="text-xs tabular-nums text-zinc-400 line-through">
                    ${item.newPrice}
                  </span>
                  <span className="text-xs font-semibold tabular-nums text-amber-400">
                    {item.discountPct}% off new
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
