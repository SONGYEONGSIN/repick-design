import { ArrowRight } from "lucide-react";
import type { MatchState } from "./model";
import { ACCENT_TEXT, FG, FOCUS_RING, HEADING_TRACKING, MUTED, ON_ACCENT_WHITE, PROSE_WIDTH_CTA } from "./tokens";

interface ClosingCtaProps {
  state: MatchState;
}

/**
 * The closing CTA reads `state.count` / `state.countLabel` -- the exact same `MatchState` object
 * produced by `deriveMatchState` in `Client.tsx` and consumed by the Hero, the histogram and the
 * explore grid. There is no second literal here that merely looks plausible: moving either brush
 * in the Hero changes this sentence too.
 */
export function ClosingCta({ state }: ClosingCtaProps) {
  return (
    <section className="px-4 py-14 sm:px-8 sm:py-20 lg:px-12">
      <div className="max-w-[640px]">
        <h2 className={`text-[28px] font-extrabold leading-[1.15] ${HEADING_TRACKING} tabular-nums sm:text-[36px]`} style={{ color: FG }}>
          {state.countLabel} your ranges right now.
        </h2>
        <p className={`mt-3 text-[15px] font-normal leading-[1.55] ${PROSE_WIDTH_CTA}`} style={{ color: MUTED }}>
          Keep adjusting the price ceiling and the battery floor above, or create an account and
          repick keeps matching as new listings clear your ranges.
        </p>
        <a
          href="#hero"
          className={`mt-5 inline-flex items-center gap-2 rounded-full px-6 py-3 text-[15px] font-semibold ${FOCUS_RING}`}
          style={{ backgroundColor: ACCENT_TEXT, color: ON_ACCENT_WHITE }}
        >
          <span className="tabular-nums">
            Start with {state.count} matching listing{state.count === 1 ? "" : "s"}
          </span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
