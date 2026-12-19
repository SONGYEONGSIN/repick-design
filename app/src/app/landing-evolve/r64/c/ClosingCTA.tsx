import { AUCTION_ITEM, estimateDeltaPct, eventAt, formatUSD } from "./data";
import { DISPLAY, Eyebrow, PrimaryButton } from "./ui";

type Props = {
  eventIndex: number;
};

/**
 * Closing CTA. The headline number here is never a hardcoded literal -- it reads the exact same
 * `eventIndex` state the Hero and Value-section scrubs share, so whatever moment a visitor last
 * left the replay at (not necessarily "Sold") is the one quoted back to them here. Scroll back up,
 * drag to a different point in the auction, and this section's numbers change with it.
 */
export function ClosingCTA({ eventIndex }: Props) {
  const event = eventAt(eventIndex);
  const delta = estimateDeltaPct(event.price);
  const above = delta >= 0;

  return (
    <section className="px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
      <div className="mx-auto w-full max-w-[1240px]">
        <div
          className="rounded-3xl border border-zinc-800 px-6 py-12 sm:px-12 sm:py-16"
          style={{ backgroundColor: "#13121A" }}
        >
          <div className="mx-auto max-w-[680px] text-center">
            <Eyebrow>Where you left the replay</Eyebrow>
            <p
              className="mt-4 text-[clamp(1.6rem,4.2vw,2.6rem)] font-extrabold leading-[1.14] tracking-[-0.01em] text-zinc-50"
              style={DISPLAY}
            >
              {event.status} — {formatUSD(event.price)}, {event.bidders} bidder
              {event.bidders === 1 ? "" : "s"}.
            </p>
            <p className="mx-auto mt-4 max-w-[480px] text-[16px] font-normal leading-[1.6] text-zinc-300">
              At this point in {AUCTION_ITEM.name}&rsquo;s auction, the price sat{" "}
              <span className="font-semibold text-zinc-100">
                {Math.abs(delta)}% {above ? "above" : "below"}
              </span>{" "}
              repick&rsquo;s {formatUSD(AUCTION_ITEM.estimate)} estimate. List with repick and a
              real replay like this one runs for your item too.
            </p>
            <div className="mt-8 flex justify-center">
              <PrimaryButton href="#value">Start your own listing</PrimaryButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
