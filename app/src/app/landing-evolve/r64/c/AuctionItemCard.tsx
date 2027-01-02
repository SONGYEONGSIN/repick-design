import Image from "next/image";
import { ArrowDownRight, ArrowUpRight, BadgeCheck, ShieldCheck } from "lucide-react";
import { AUCTION_ITEM, estimateDeltaPct, formatUSD, type BidEvent } from "./data";
import { ACCENT_BASE } from "./ui";

/**
 * The Hero's own proof card -- all four badge types (AI match %, condition grade, seller
 * verification, before/after price) live here, inside the Hero component itself rather than a
 * section below it. Three badges are static; the fourth (before/after) is the one genuinely live
 * value: it reads the currently scrubbed bid event, so dragging the auction replay control changes
 * this card's price and its above/below-estimate arrow, not just the scrub panel's own readout.
 * Badges sit in a row below the photo, never overlaid on it, so a failed image load never
 * collides with badge text.
 */
export function AuctionItemCard({ event }: { event: BidEvent }) {
  const delta = estimateDeltaPct(event.price);
  const above = delta >= 0;

  return (
    <article
      className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-zinc-800"
      style={{ backgroundColor: "#13121A" }}
    >
      <div className="relative aspect-[4/3] w-full flex-none bg-zinc-900">
        <Image
          src={`https://images.unsplash.com/photo-${AUCTION_ITEM.photoId}?auto=format&fit=crop&w=800&q=70`}
          alt={`${AUCTION_ITEM.name}, ${AUCTION_ITEM.conditionLabel.toLowerCase()}, listed on repick`}
          fill
          sizes="(min-width: 1024px) 340px, (min-width: 640px) 70vw, 90vw"
          className="object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
          {AUCTION_ITEM.brand} · {AUCTION_ITEM.category}
        </p>
        <p className="mt-1 text-[16px] font-semibold tracking-[-0.01em] text-zinc-50">{AUCTION_ITEM.name}</p>

        <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1 tabular-nums">
          <span className="text-[13px] text-zinc-400 line-through">
            est. {formatUSD(AUCTION_ITEM.estimate)}
          </span>
          <span
            className="text-[19px] font-extrabold text-zinc-50"
            style={{ fontFamily: "var(--font-display-mono)" }}
          >
            {formatUSD(event.price)}
          </span>
          <span
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold text-white"
            style={{ backgroundColor: ACCENT_BASE }}
          >
            {above ? (
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" strokeWidth={2.5} />
            ) : (
              <ArrowDownRight className="h-3 w-3" aria-hidden="true" strokeWidth={2.5} />
            )}
            {Math.abs(delta)}% {above ? "above" : "below"} estimate
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-zinc-700 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-zinc-200">
            {AUCTION_ITEM.matchPct}% AI match
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-zinc-700 px-2.5 py-1 text-[11px] font-semibold text-zinc-200">
            <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={2} style={{ color: ACCENT_BASE }} />
            {AUCTION_ITEM.conditionLabel}
          </span>
          {AUCTION_ITEM.verified && (
            <span className="inline-flex items-center gap-1 rounded-full border border-zinc-700 px-2.5 py-1 text-[11px] font-semibold text-zinc-200">
              <ShieldCheck
                className="h-3.5 w-3.5"
                aria-hidden="true"
                strokeWidth={2}
                style={{ color: ACCENT_BASE }}
              />
              Verified seller
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
