"use client";

import Image from "next/image";
import { BadgeCheck, Pin, ShieldCheck, Sparkles } from "lucide-react";
import type { Listing } from "./data";
import { discountPercent } from "./data";
import { Reveal } from "./Reveal";

function unsplash(photoId: string, width: number) {
  return `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=${width}&q=80`;
}

function PreviewCard({
  listing,
  pinned,
  onToggle,
  index,
}: {
  listing: Listing;
  pinned: boolean;
  onToggle: (id: string) => void;
  index: number;
}) {
  const discount = discountPercent(listing);

  return (
    <Reveal delay={index * 0.06} className="h-full">
      <button
        type="button"
        aria-pressed={pinned}
        onClick={() => onToggle(listing.id)}
        className={`flex h-full w-full flex-col gap-4 rounded-3xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0369A1] ${
          pinned
            ? "border-[#0284C7] bg-[#EAF6FC]"
            : "border-[#E7E7E5] bg-white hover:border-[#B9BEC4]"
        }`}
      >
        <span className="relative block aspect-[4/5] w-full overflow-hidden rounded-2xl bg-[#F0F1F2]">
          <Image
            src={unsplash(listing.photoId, 480)}
            alt={listing.imageAlt}
            fill
            sizes="(min-width: 768px) 220px, 45vw"
            className="object-cover"
          />
        </span>

        <span className="flex flex-col gap-1">
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5B6168]">
            {listing.category}
          </span>
          <span className="text-[16px] font-extrabold leading-tight tracking-[-0.02em] text-[#0B0D10]">
            {listing.name}
            <span className="sr-only">
              {pinned ? ", pinned for comparison" : ", tap to pin for comparison"}
            </span>
          </span>
          <span className="flex items-baseline gap-2 text-[15px] font-extrabold tabular-nums text-[#0B0D10]">
            ${listing.price}
            <span className="text-[12px] font-semibold text-[#5B6168] line-through">
              ${listing.originalPrice}
            </span>
            <span className="text-[12px] font-semibold tabular-nums text-[#0369A1]">
              −{discount}%
            </span>
          </span>
        </span>

        <span className="flex items-start gap-1.5 rounded-xl bg-[#FAFAFA] px-2.5 py-2 text-[12px] leading-[1.6] text-[#3A3F45]">
          <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0369A1]" aria-hidden="true" />
          {listing.aiTag}
        </span>

        <span className="mt-auto flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full border border-[#E7E7E5] px-2 py-1 text-[11px] font-semibold text-[#0B0D10]">
            <BadgeCheck className="h-3 w-3 text-[#0369A1]" aria-hidden="true" />
            Grade {listing.conditionGrade}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#E7E7E5] px-2 py-1 text-[11px] font-semibold text-[#0B0D10]">
            <ShieldCheck className="h-3 w-3 text-[#0369A1]" aria-hidden="true" />
            {listing.verifiedSeller ? "Verified" : "Unverified"}
          </span>
          {pinned ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#0284C7] px-2 py-1 text-[11px] font-semibold text-[#0B0D10]">
              <Pin className="h-3 w-3 fill-current" aria-hidden="true" />
              Pinned
            </span>
          ) : null}
        </span>
      </button>
    </Reveal>
  );
}

export function ProductPreview({
  listings,
  pinnedIds,
  onTogglePin,
}: {
  listings: Listing[];
  pinnedIds: string[];
  onTogglePin: (id: string) => void;
}) {
  return (
    <section id="preview" className="bg-white py-24">
      <div className="mx-auto max-w-[1180px] px-6 md:px-10">
        <div className="max-w-[640px]">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0369A1]">
            Product preview
          </p>
          <h2 className="mt-3 text-[clamp(1.75rem,1.4rem+1.6vw,2.5rem)] font-extrabold tracking-[-0.02em] text-[#0B0D10]">
            Every listing, fully audited
          </h2>
          <p className="mt-4 max-w-[480px] text-[16px] leading-[1.6] text-[#3A3F45]">
            Each card carries the same four checks our pin-comparison runs:
            AI match reasoning, condition grade, seller verification, and
            the real discount off original retail.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {listings.map((listing, index) => (
            <PreviewCard
              key={listing.id}
              listing={listing}
              pinned={pinnedIds.includes(listing.id)}
              onToggle={onTogglePin}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
