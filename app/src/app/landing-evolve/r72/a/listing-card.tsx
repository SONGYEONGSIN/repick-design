"use client";

import Image from "next/image";
import { useState } from "react";
import { discountPct, formatCurrency, type Listing } from "./data";
import { CARD_SURFACE, CHIP, CHIP_ACCENT, DISCLOSURE_BTN } from "./ui";

function VerifiedMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="h-3.5 w-3.5 shrink-0 fill-current"
    >
      <path d="M10 1.5 12.4 3.6 15.5 3.2 16.1 6.3 18.6 8.2 17 11l1.6 2.8-2.5 1.9-.6 3.1-3.1-.4L10 20.5 7.6 18.4 4.5 18.8l-.6-3.1-2.5-1.9L2.9 11 1.4 8.2l2.5-1.9.6-3.1 3.1.4L10 1.5Zm-1 11.1 4.6-4.6-1.1-1.1-3.5 3.5-1.6-1.6-1.1 1.1 2.7 2.7Z" />
    </svg>
  );
}

export function ListingCard({
  listing,
  variant = "rich",
}: {
  listing: Listing;
  variant?: "rich" | "compact";
}) {
  const [expanded, setExpanded] = useState(false);
  const discount = discountPct(listing);
  const reasoningId = `reasoning-${listing.id}`;

  if (variant === "compact") {
    return (
      <div className={`${CARD_SURFACE} min-w-0 p-4`}>
        <p className="truncate text-sm font-bold text-zinc-100">{listing.title}</p>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="tabular-nums text-lg font-bold text-white">
            {formatCurrency(listing.price)}
          </span>
          <span className="tabular-nums text-xs font-normal text-zinc-400 line-through">
            {formatCurrency(listing.retail)}
          </span>
        </div>
        <div className="mt-3 flex min-w-0 flex-wrap gap-1.5">
          <span className={CHIP}>
            <span className="tabular-nums">{discount}%</span> off
          </span>
          <span className={CHIP}>{listing.grade}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`${CARD_SURFACE} min-w-0 overflow-hidden`}>
      <div className="relative aspect-[4/3] w-full bg-zinc-900">
        <Image
          src={listing.image}
          alt={`${listing.title}, condition grade ${listing.grade}`}
          fill
          sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 320px"
          className="object-cover"
        />
      </div>
      <div className="p-5">
        <h3 className="text-base font-bold text-zinc-50">{listing.title}</h3>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="tabular-nums text-xl font-bold text-white">
            {formatCurrency(listing.price)}
          </span>
          <span className="tabular-nums text-sm font-normal text-zinc-400 line-through">
            {formatCurrency(listing.retail)}
          </span>
          <span className="tabular-nums text-sm font-bold text-[#FB7185]">
            {discount}% off
          </span>
        </div>

        <div className="mt-4 flex min-w-0 flex-wrap gap-1.5">
          <span className={CHIP}>
            <span className="tabular-nums">{listing.matchPct}%</span> match
          </span>
          <span className={CHIP}>{listing.grade}</span>
          {listing.verified ? (
            <span className={CHIP_ACCENT}>
              <VerifiedMark />
              Verified seller
            </span>
          ) : null}
        </div>

        <button
          type="button"
          className={`${DISCLOSURE_BTN} mt-4`}
          aria-expanded={expanded}
          aria-controls={reasoningId}
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "Hide the match notes" : "Read the match notes"}
        </button>

        {expanded ? (
          <ul id={reasoningId} className="mt-3 space-y-1.5">
            {listing.matchTags.map((tag) => (
              <li key={tag} className="flex gap-2 text-sm font-normal leading-relaxed text-zinc-300">
                <span aria-hidden="true" className="text-[#FB7185]">
                  —
                </span>
                {tag}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
