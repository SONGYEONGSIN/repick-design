import { Bike, Mountain } from "lucide-react";
import { discountPercent, formatUsd, gradeFromScore, type Listing } from "../data";
import { GradeBadge, VerifiedBadge } from "./Badges";

/**
 * The compact proof card that lives inside Hero's own rail — deliberately lean (no photo-sized
 * image, a small icon swatch instead) so three of these plus the dial and radar still clear the
 * mobile fold. The full, richer card with a reasoning disclosure lives in `ProductCard.tsx`.
 */
export function ProofCard({ listing }: { listing: Listing }) {
  const Icon = listing.category === "Mountain" ? Mountain : Bike;
  const discount = discountPercent(listing);
  return (
    <div className="flex w-[172px] shrink-0 flex-col gap-2 rounded-xl border border-white/10 bg-[#111117] p-3">
      <div className="flex items-center gap-2">
        <div aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5">
          <Icon className="h-4 w-4 text-zinc-400" strokeWidth={1.75} />
        </div>
        <div className="min-w-0">
          <p className="truncate text-[12px] font-semibold tracking-[-0.01em] text-white">{listing.name}</p>
          <p className="truncate text-[11px] font-normal text-zinc-400">{listing.brand}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1">
        <GradeBadge grade={gradeFromScore(listing.conditionScore)} />
        <span className="font-mono text-[11px] font-semibold tracking-[0.12em] text-[#34D399]">
          {listing.match}% match
        </span>
      </div>
      <VerifiedBadge verified={listing.verified} />
      <p className="text-[12px] font-normal leading-[1.4] text-zinc-300">
        <span className="text-zinc-400 line-through">{formatUsd(listing.retailPrice)}</span>{" "}
        <span className="font-semibold text-white">{formatUsd(listing.price)}</span>{" "}
        <span style={{ color: "#34D399" }} className="font-semibold">
          −{discount}%
        </span>
      </p>
    </div>
  );
}
