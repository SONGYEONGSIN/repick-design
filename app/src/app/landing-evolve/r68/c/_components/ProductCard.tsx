"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { discountPercent, formatUsd, gradeFromScore, type Listing } from "../data";
import { CategoryTile, DiscountBadge, GradeBadge, MatchBadge, VerifiedBadge } from "./Badges";

/**
 * The rich card for the product-preview grid. The category tile reserves its aspect ratio and
 * background color up front — there's no photo to fail to load, so there's nothing for badge text
 * to collide with — and every proof badge sits in its OWN row below the tile, never layered on
 * top of it.
 */
export function ProductCard({ listing }: { listing: Listing }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const discount = discountPercent(listing);
  const grade = gradeFromScore(listing.conditionScore);

  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-2xl border border-white/10 bg-[#111117] p-4">
      <CategoryTile category={listing.category} />

      <div>
        <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-zinc-400">{listing.category}</p>
        <h3 className="mt-0.5 text-[16px] font-extrabold tracking-[-0.02em] text-white">{listing.name}</h3>
        <p className="text-[13px] font-normal text-zinc-300">{listing.brand}</p>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <MatchBadge value={listing.match} />
        <GradeBadge grade={grade} />
      </div>
      <VerifiedBadge verified={listing.verified} />

      <p className="flex items-baseline gap-2 text-[14px]">
        <span className="text-zinc-400 line-through">{formatUsd(listing.retailPrice)}</span>
        <span className="text-[17px] font-extrabold tracking-[-0.02em] text-white">{formatUsd(listing.price)}</span>
      </p>
      <DiscountBadge price={listing.price} retailPrice={listing.retailPrice} discount={discount} />

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        className="mt-1 flex min-h-[36px] items-center justify-between gap-2 rounded-lg border border-white/10 px-3 py-2 text-left text-[13px] font-semibold text-zinc-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#34D399]"
      >
        Why this match
        <ChevronDown aria-hidden className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <ul
        id={panelId}
        hidden={!open}
        className="flex list-none flex-col gap-1.5 pl-0 text-[13px] font-normal leading-[1.5] text-zinc-300"
      >
        {listing.matchReasons.map((reason) => (
          <li key={reason} className="flex gap-2">
            <span aria-hidden className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[#34D399]" />
            {reason}
          </li>
        ))}
      </ul>
      <p className="text-[13px] font-normal leading-[1.5] text-zinc-400">{listing.blurb}</p>
    </div>
  );
}
