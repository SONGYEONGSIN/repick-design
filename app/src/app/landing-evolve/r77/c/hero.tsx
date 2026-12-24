import { ArrowRight, ShieldCheck } from "lucide-react";
import { MatchFinder, type MatchFinderState } from "./match-finder";
import { ACCENT_SMALL, FOCUS_RING, PROSE_HERO } from "./tokens";

// CRITICAL per the brief: the quiz (<MatchFinder/>) is invoked directly inside THIS component's
// own JSX, one level deep inside the same grid as the h1 — not rendered as a sibling section
// after <Hero/>. There is exactly one other top-level section between <body> and this one: none.
// Hero is mounted first in landing-client.tsx and the device lives in its right-hand column.
export function Hero(props: MatchFinderState) {
  return (
    <section id="top" className="relative overflow-hidden bg-white px-5 pb-20 pt-14 sm:px-8 sm:pb-24 sm:pt-20 lg:px-10 lg:pb-28 lg:pt-24">
      <div className="mx-auto grid w-full max-w-[1180px] grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Left: asymmetric headline column, 7 of 12 on desktop */}
        <div className="lg:col-span-7">
          <p
            className="flex items-center gap-2 text-[13px] font-semibold tracking-[0.28em]"
            style={{ color: ACCENT_SMALL }}
          >
            <span className="h-1.5 w-1.5 shrink-0 rounded-sm" style={{ backgroundColor: ACCENT_SMALL }} aria-hidden="true" />
            AI-matched resale
          </p>

          <h1
            className="mt-5 text-[clamp(2.25rem,8vw,3.25rem)] font-extrabold leading-[1.03] tracking-[-0.02em] text-[#14120F] lg:text-[clamp(3.25rem,4.5vw,4.75rem)]"
            style={{ fontFamily: "var(--font-display-wide)" }}
          >
            Secondhand that actually fits.
          </h1>

          <p className={`mt-6 text-[17px] font-normal leading-relaxed text-zinc-600 ${PROSE_HERO}`}>
            Answer two short questions and repick narrows real listings to what matches —
            each one already carrying a match score, a condition grade, and a verified seller
            check.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a
              href="#how-it-works"
              className={`${FOCUS_RING} inline-flex items-center gap-2 rounded-full bg-[#047857] px-5 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#036247]`}
            >
              See how matching works
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <span className="inline-flex items-center gap-1.5 text-[13px] font-normal text-zinc-500">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" style={{ color: ACCENT_SMALL }} />
              180,000+ listings graded and verified
            </span>
          </div>
        </div>

        {/* Right: the quiz device itself, 5 of 12 on desktop — nested inside Hero's own grid. */}
        <div className="lg:col-span-5">
          <MatchFinder {...props} />
        </div>
      </div>
    </section>
  );
}
