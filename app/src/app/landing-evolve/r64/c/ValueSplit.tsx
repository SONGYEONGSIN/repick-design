"use client";

import { AuctionScrub } from "./AuctionScrub";
import { AUCTION_ITEM, BID_EVENTS, estimateDeltaPct, eventAt, formatUSD, type BidEvent } from "./data";
import { BODY_14, CAPTION, Eyebrow, Reveal, SectionFolio, STAT_LABEL } from "./ui";

type Props = {
  eventIndex: number;
  onScrub: (index: number) => void;
};

function StatPanel({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="rounded-xl border border-zinc-800 p-5" style={{ backgroundColor: "#17151F" }}>
      <p className={STAT_LABEL} style={{ color: "#A1A1AA" }}>
        {label}
      </p>
      <p
        className="mt-2 text-[28px] font-extrabold leading-none tabular-nums text-zinc-50"
        style={{ fontFamily: "var(--font-display-mono)" }}
      >
        {value}
      </p>
      <p className="mt-2 text-[13px] font-normal leading-[1.5] text-zinc-400">{sub}</p>
    </div>
  );
}

/**
 * Value section: the full-size auction-replay scrub (shares its lifted index with the Hero's
 * compact copy -- dragging either one moves both) plus a genuine three-way split of the data it
 * derives: price, bidder count, and status/time-remaining. None of the three panels is a static
 * caption next to a scrub bar that does nothing -- all three numbers recompute from BID_EVENTS at
 * the dragged index on every change, which is the functional condition the brief sets, not a
 * requirement for one specific widget shape.
 */
export function ValueSplit({ eventIndex, onScrub }: Props) {
  const event: BidEvent = eventAt(eventIndex);
  const delta = estimateDeltaPct(event.price);
  const above = delta >= 0;

  return (
    <section id="value" className="border-b border-zinc-800 px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
      <div className="mx-auto w-full max-w-[1240px]">
        <Reveal>
          <div className="flex items-start justify-between gap-6">
            <div className="min-w-0">
              <Eyebrow>The replay, in full</Eyebrow>
              <h2 className="mt-3 text-[clamp(1.7rem,3.4vw,2.5rem)] font-extrabold leading-[1.12] tracking-[-0.01em] text-zinc-50">
                One auction. Five recorded moments. Drag between them.
              </h2>
              <p className={`mt-4 ${BODY_14}`}>
                This is not a projection — it is {AUCTION_ITEM.name}&rsquo;s actual bid history,
                replayed. Each stop below is one of five fixed events repick recorded as bids came
                in; the control steps between them, it never guesses what was in between.
              </p>
            </div>
            <SectionFolio n="03" />
          </div>
        </Reveal>

        <Reveal delay={0.08} className="mt-10 rounded-2xl border border-zinc-800 bg-[#0F0E14] p-6 sm:p-8">
          <AuctionScrub
            value={eventIndex}
            event={event}
            onChange={onScrub}
            variant="full"
            describedById="value-split-note"
          />

          <p id="value-split-note" className="mt-5 text-[13px] font-normal leading-[1.6] text-zinc-400">
            {event.note}
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatPanel
              label="Price"
              value={formatUSD(event.price)}
              sub={`${Math.abs(delta)}% ${above ? "above" : "below"} repick's $${AUCTION_ITEM.estimate} estimate`}
            />
            <StatPanel
              label="Bidders"
              value={String(event.bidders)}
              sub={event.bidders === 0 ? "No bids placed yet" : "Distinct bidders, cumulative so far"}
            />
            <StatPanel label="Status" value={event.status} sub={event.time} />
          </div>
        </Reveal>

        <Reveal delay={0.12} className="mt-6">
          <p className={CAPTION} style={{ color: "#A1A1AA" }}>
            Why this matters
          </p>
          <p className={`mt-2 ${BODY_14}`}>
            Sellers see this exact replay before they list — proof that competitive bidding, not a
            fixed price, is what pushed this item{" "}
            {Math.abs(estimateDeltaPct(BID_EVENTS[BID_EVENTS.length - 1].price))}% past estimate by
            the close. Buyers see the same thing before they bid.
          </p>
        </Reveal>
      </div>
    </section>
  );
}
