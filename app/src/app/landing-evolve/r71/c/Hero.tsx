// The hero. Headline, subhead and the one primary CTA sit on the left; the priority stack and
// the top of the re-ranked results sit on the right, in the SAME component -- repick's drag
// device is the hero's manipulation, so its output (the matches it currently favors, with their
// proof badges) has to render inside this file's own return, not in a ProductPreview component
// that merely sits below it on the page.

import { PriorityStack } from "./PriorityStack";
import { ListingCard } from "./ListingCard";
import type { ScoredListing, CriterionKey } from "./scoring";
import { ACCENT_FILL, ACCENT_TEXT, FOCUS_RING, MUTED_TEXT, ON_ACCENT_FILL_TEXT, SUBHEAD_WIDTH } from "./tokens";

interface HeroProps {
  order: CriterionKey[];
  onReorder: (next: CriterionKey[]) => void;
  ranked: ScoredListing[];
  topLabel: string;
}

const HERO_RESULT_COUNT = 3;

export function Hero({ order, onReorder, ranked, topLabel }: HeroProps) {
  const top = ranked.slice(0, HERO_RESULT_COUNT);

  return (
    <section aria-labelledby="hero-heading" className="relative overflow-hidden px-4 pb-16 pt-14 sm:px-6 sm:pt-20 lg:px-10 lg:pb-20 lg:pt-24">
      <p aria-hidden="true" className={`absolute right-4 top-6 text-[12px] font-semibold tracking-[0.12em] ${MUTED_TEXT} sm:right-6 lg:right-10`}>
        01 / repick
      </p>

      <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="flex min-w-0 flex-col gap-5 lg:col-span-5">
          <p className={`text-[11px] font-semibold uppercase tracking-[0.28em] ${ACCENT_TEXT}`}>repick &middot; drag your priorities</p>
          <h1
            id="hero-heading"
            className="text-[clamp(2.1rem,8.2vw,3rem)] font-extrabold leading-[1.07] tracking-[-0.02em] text-white lg:text-[clamp(2.4rem,3.3vw,3.5rem)] lg:leading-[1.04]"
          >
            Rank the deals your way, not ours.
          </h1>
          <p className={`${SUBHEAD_WIDTH} text-[15.5px] leading-[1.6] ${MUTED_TEXT} sm:text-[16.5px]`}>
            Drag Price, Condition, Seller Trust and Shipping Speed into the order that matters to
            you. Every listing on this page re-sorts against your exact weighting, live.
          </p>
          <div>
            <a
              href="#catalog"
              className={`${FOCUS_RING} ${ACCENT_FILL} ${ON_ACCENT_FILL_TEXT} inline-block rounded-full px-6 py-3 text-[14.5px] font-semibold`}
            >
              See the full ranked catalog
            </a>
          </div>

          <div className="pt-2">
            <p className={`mb-2 text-[12px] uppercase tracking-[0.16em] ${MUTED_TEXT}`}>Your priority order</p>
            <PriorityStack order={order} onReorder={onReorder} />
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-4 lg:col-span-7">
          <div role="status" aria-live="polite" className="flex items-baseline justify-between gap-3">
            <p className="text-[13px] font-semibold text-white sm:text-[14px]">
              Top match right now: <span className="text-[#7DD3FC]">{topLabel}</span>
            </p>
            <p className={`text-[12px] ${MUTED_TEXT}`}>Re-sorts the instant you reorder</p>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {top.map((scored, i) => (
              <ListingCard key={scored.listing.id} scored={scored} rank={i + 1} compact />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
