"use client";

import { BadgeCheck, Check, Percent, Tag } from "lucide-react";
import { discountPercent, getListing, trustTier } from "./data";

type TrustDetailProps = {
  selectedId: string;
};

/**
 * The panel below the graph — it reads whichever node is currently selected and always shows
 * all four badge types for that one listing: match percentage, condition grade, a verification
 * badge, and the before/after discount. This lives inside Hero's own markup, not a later
 * section, so the proof is visible without scrolling no matter which node a visitor lands on.
 */
export default function TrustDetail({ selectedId }: TrustDetailProps) {
  const listing = getListing(selectedId);
  const discount = discountPercent(listing);
  const tier = trustTier(listing.trustWeight);

  return (
    <div className="mt-3 rounded-2xl border border-zinc-200 bg-white p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
            Selected listing
          </p>
          <h2 className="mt-1 text-lg font-extrabold tracking-[-0.01em] text-zinc-900">
            {listing.name}
          </h2>
          <p className="text-sm font-normal text-zinc-500">{listing.size}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-xl font-extrabold tabular-nums text-zinc-900">
            ${listing.priceUsd}
          </p>
          <p className="text-sm font-normal tabular-nums text-zinc-500 line-through">
            ${listing.originalUsd}
          </p>
        </div>
      </div>

      {/* All four required badge types, on their own row — never layered over an image. */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-semibold text-zinc-700">
          <Percent className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="tabular-nums">{listing.matchPercent}%</span> match
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-semibold text-zinc-700">
          Grade {listing.conditionGrade}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#EEEAFB] px-2.5 py-1 text-[11px] font-semibold text-[#4338CA]">
          <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
          {listing.verificationLabel}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-semibold text-zinc-700">
          <Tag className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="tabular-nums">{discount}%</span> off
        </span>
      </div>

      <div className="mt-5 border-t border-zinc-100 pt-4">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-zinc-600">
          Why this edge is {tier.toLowerCase()} — trust weight{" "}
          <span className="tabular-nums">{listing.trustWeight}/100</span>
        </p>
        <ul className="mt-2 flex flex-col gap-1.5">
          {listing.checklist.map((item) => (
            <li key={item} className="flex items-start gap-2 text-sm font-normal leading-[1.6] text-zinc-700">
              <Check className="mt-[3px] h-4 w-4 shrink-0 text-[#4338CA]" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
