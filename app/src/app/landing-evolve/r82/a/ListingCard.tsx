import Image from "next/image";
import { BadgeCheck, Sparkles } from "lucide-react";
import type { Listing } from "./data";
import { discountPct, formatUsd } from "./model";

/**
 * The fully-tagged listing card: AI-match-reason tag, condition grade, seller verification
 * badge, and before/after discount \u2014 all in a row BELOW the photo, never overlaid on top of
 * it, so a failed/slow image load's default alt text never collides with a badge.
 */
export function ListingCard({ listing, compact = false }: { listing: Listing; compact?: boolean }) {
  const discount = discountPct(listing.retail, listing.priceNow);

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
      <div className="relative aspect-[4/3] w-full shrink-0 bg-zinc-900">
        <Image
          src={`https://images.unsplash.com/photo-${listing.photoId}?auto=format&fit=crop&w=640&h=480&q=80`}
          alt={listing.alt}
          fill
          sizes="(min-width: 1024px) 320px, 45vw"
          className="object-cover"
        />
      </div>

      <div className={compact ? "flex flex-col gap-2 p-3" : "flex flex-col gap-3 p-4"}>
        <div className="flex items-baseline justify-between gap-2">
          <p className="min-w-0 truncate text-sm font-semibold text-white">{listing.name}</p>
          <p className="shrink-0 text-xs font-normal tabular-nums text-zinc-400">{listing.category}</p>
        </div>

        <p className="flex items-start gap-1.5 text-xs font-normal leading-[1.5] text-zinc-400">
          <Sparkles size={13} aria-hidden="true" className="mt-0.5 shrink-0 text-rose-300" />
          <span>{listing.matchReason}</span>
        </p>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-full bg-rose-600 px-2 py-0.5 text-[11px] font-semibold text-white">{listing.matchPct}% match</span>
          <span className="rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-semibold text-zinc-200">{listing.grade}</span>
          <span className="rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-semibold text-zinc-200">{discount}% off retail</span>
        </div>

        <p className="flex items-center gap-1.5 text-[11px] font-normal text-zinc-400">
          <BadgeCheck
            size={13}
            aria-hidden="true"
            className={listing.verified ? "mt-0.5 shrink-0 text-rose-300" : "mt-0.5 shrink-0 text-zinc-500"}
          />
          <span>{listing.verificationNote}</span>
        </p>

        <div className="mt-1 flex items-baseline gap-2">
          <span className="text-lg font-extrabold tabular-nums text-white">{formatUsd(listing.priceNow)}</span>
          <span className="text-xs font-normal tabular-nums text-zinc-400 line-through">{formatUsd(listing.retail)}</span>
        </div>
      </div>
    </div>
  );
}
