import Image from "next/image";
import { MatchScoreTag, GradeBadge, VerifiedBadge, DiscountBadge } from "./Badges";
import type { ScoredListing } from "../data";

/**
 * The hero's own proof-of-product row: a small, fixed-size thumbnail beside text — never a
 * full-width photo stacked on top of copy, so it can't eat the mobile vertical budget the way a
 * tall hero photo would. Badges sit in their own row under the name, never layered on the image,
 * so a slow/broken image's default alt text has nothing to collide with. Match %, condition
 * grade, verification and the before/after discount are all present on every row.
 */
export function ReceiptRow({ listing }: { listing: ScoredListing }) {
  return (
    <li className="flex min-w-0 flex-col gap-2 border-b border-white/10 py-3 last:border-b-0">
      <div className="flex min-w-0 items-center gap-3">
        <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-[#1C1C24]">
          <Image
            src={`${listing.image}?auto=format&fit=crop&w=96&q=70`}
            alt={listing.imageAlt}
            fill
            sizes="48px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13.5px] font-semibold leading-tight tracking-[-0.01em] text-white">
            {listing.name}
          </p>
          <p className="truncate text-[11px] font-normal text-[#A1A1AA]">
            {listing.brand} · {listing.size}
          </p>
        </div>
        <MatchScoreTag score={listing.score} />
      </div>
      <div className="flex flex-wrap gap-1.5 pl-[60px]">
        <GradeBadge grade={listing.grade} />
        {listing.verified && <VerifiedBadge />}
        <DiscountBadge discount={listing.discount} />
      </div>
    </li>
  );
}
