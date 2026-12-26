"use client";

import { AuctionItemCard } from "./AuctionItemCard";
import { AuctionScrub } from "./AuctionScrub";
import { eventAt, type BidEvent } from "./data";
import { BODY_16, DISPLAY, Eyebrow, PrimaryButton } from "./ui";

type Props = {
  eventIndex: number;
  onScrub: (index: number) => void;
};

/**
 * Hero: headline, subhead, and single CTA on the left; the compact auction-replay scrub plus the
 * full four-badge proof card on the right -- both literal descendants of this one component, in
 * the same grid, never a sibling section below it. Both carry real non-zero data by default (the
 * auction's SOLD state), so the first render already shows a completed, meaningful outcome rather
 * than an empty "0 bidders" placeholder. On mobile the grid collapses to one column in DOM order:
 * headline/subhead/CTA first, device and proof card second, kept deliberately compact (short
 * subhead, tight spacing) so both halves clear the first screen at 390px width.
 */
export function Hero({ eventIndex, onScrub }: Props) {
  const event: BidEvent = eventAt(eventIndex);

  return (
    <section className="border-b border-zinc-800 px-5 pt-12 pb-10 sm:px-8 lg:px-12 lg:pt-16 lg:pb-14">
      <div className="mx-auto w-full max-w-[1240px]">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
          {/* Left: headline, subhead, single CTA */}
          <div className="min-w-0 lg:col-span-5">
            <Eyebrow>Sell on repick</Eyebrow>
            <h1
              className="mt-4 text-[clamp(1.9rem,7vw,3.4rem)] font-extrabold leading-[1.08] tracking-[-0.01em] text-zinc-50"
              style={DISPLAY}
            >
              Drag the clock back. Watch a real sale happen again.
            </h1>
            <p className={`mt-4 ${BODY_16}`}>
              Scrub through the actual bid history of a past repick auction. Every stop on the
              track is a real recorded moment — price, bidder count, and time left, exactly as
              they happened.
            </p>

            <div className="mt-6">
              <PrimaryButton href="#value">See how the price climbed</PrimaryButton>
            </div>
          </div>

          {/* Right: the live device (compact scrub) + the full four-badge product proof */}
          <div className="min-w-0 lg:col-span-7">
            <div className="rounded-2xl border border-zinc-800 p-4 sm:p-5" style={{ backgroundColor: "#13121A" }}>
              <AuctionScrub value={eventIndex} event={event} onChange={onScrub} variant="compact" />
            </div>

            <div className="mt-4 max-w-[380px]">
              <AuctionItemCard event={event} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
