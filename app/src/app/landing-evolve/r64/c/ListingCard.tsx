import Image from "next/image";
import { ArrowDownRight, BadgeCheck, ShieldCheck } from "lucide-react";
import { discountPct, formatUSD, type Listing } from "./data";
import { ACCENT_BASE } from "./ui";

/**
 * Product-preview card. All four proof badges (AI match %, condition grade, seller verification,
 * before/after discount) sit in a row *below* the photo, never as absolute overlays on top of it
 * -- a slow or failed remote image never collides with badge text, because the image container
 * reserves a fixed aspect ratio plus a background color before the photo decodes either way.
 */
export function ListingCard({ listing }: { listing: Listing }) {
  const discount = discountPct(listing);

  return (
    <article
      className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-zinc-800"
      style={{ backgroundColor: "#13121A" }}
    >
      <div className="relative aspect-[4/3] w-full flex-none bg-zinc-900">
        <Image
          src={`https://images.unsplash.com/photo-${listing.photoId}?auto=format&fit=crop&w=800&q=70`}
          alt={`${listing.name} by ${listing.brand}, ${listing.conditionLabel.toLowerCase()}, listed on repick`}
          fill
          sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, 90vw"
          className="object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
          {listing.brand} · {listing.category}
        </p>
        <p className="mt-1 truncate text-[15px] font-semibold tracking-[-0.01em] text-zinc-50">{listing.name}</p>

        <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1 tabular-nums">
          <span className="text-[13px] text-zinc-400 line-through">{formatUSD(listing.priceOriginal)}</span>
          <span className="text-[18px] font-extrabold text-zinc-50" style={{ fontFamily: "var(--font-display-mono)" }}>
            {formatUSD(listing.priceNow)}
          </span>
          <span
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold text-white"
            style={{ backgroundColor: ACCENT_BASE }}
          >
            <ArrowDownRight className="h-3 w-3" aria-hidden="true" strokeWidth={2.5} />
            {discount}% off
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-zinc-700 px-2.5 py-1 text-[11px] font-semibold tabular-nums text-zinc-200">
            {listing.matchPct}% AI match
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-zinc-700 px-2.5 py-1 text-[11px] font-semibold text-zinc-200">
            <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={2} style={{ color: ACCENT_BASE }} />
            {listing.conditionLabel}
          </span>
          {listing.verified && (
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
