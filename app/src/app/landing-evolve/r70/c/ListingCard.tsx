"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { ChevronDown, ShieldCheck } from "lucide-react";
import type { Listing } from "./data";
import { discountPercent } from "./data";
import { ACCENT_TEXT, FOCUS_RING, MUTED_TEXT } from "./tokens";

function formatUsd(value: number): string {
  return `$${value.toLocaleString("en-US")}`;
}

interface ListingCardProps {
  listing: Listing;
  /** Whether this listing currently satisfies every answered quiz question. */
  inRange: boolean;
  /** Compact renders a small thumbnail card for the hero's live preview panel. */
  compact?: boolean;
}

export function ListingCard({ listing, inRange, compact = false }: ListingCardProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const discount = discountPercent(listing);

  if (compact) {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-[#28282F] bg-[#15151B] p-3">
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-[#1C1C24]">
          <Image
            src={`https://images.unsplash.com/photo-${listing.photoId}?q=80&w=200&auto=format&fit=crop`}
            alt={listing.alt}
            fill
            sizes="64px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-extrabold leading-tight text-white">{listing.name}</p>
          <p className={`mt-0.5 text-[12px] ${MUTED_TEXT}`}>
            {formatUsd(listing.price)} · {listing.grade} · {discount}% under retail
          </p>
        </div>
        {listing.verified ? (
          <span className="flex shrink-0 items-center gap-1" title="Verified seller">
            <ShieldCheck className={`h-4 w-4 ${ACCENT_TEXT}`} aria-hidden="true" />
            <span className="sr-only">Verified seller</span>
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <article
      className={`flex flex-col overflow-hidden rounded-2xl border bg-[#15151B] ${
        inRange ? "border-[#28282F]" : "border-[#28282F]/50"
      }`}
    >
      {/* Only the photo dims for an out-of-range listing -- every text node below stays at full
          contrast. Dimming text itself (a plain opacity wrapper) measured out at ~2.4:1 for the
          muted caption, well under the 4.5:1 small-text floor, so the state is carried by the
          image treatment plus an explicit text label instead, never by a low-contrast color. */}
      <div
        className={`relative aspect-[4/3] w-full bg-[#1C1C24] transition-opacity ${
          inRange ? "" : "opacity-55"
        }`}
      >
        <Image
          src={`https://images.unsplash.com/photo-${listing.photoId}?q=80&w=640&auto=format&fit=crop`}
          alt={listing.alt}
          fill
          sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, 90vw"
          className="object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <p className="text-[12px] uppercase tracking-[0.1em] text-[#A1A1AA]">{listing.category}</p>
          <h3 className="mt-0.5 text-[16px] font-extrabold leading-tight text-white">{listing.name}</h3>
        </div>

        {/* Badges: a separate row below the photo, never overlaid on the image itself. */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-full border border-[#28282F] bg-[#1C1C24] px-2 py-0.5 text-[11px] font-semibold text-white">
            Grade {listing.grade}
          </span>
          {listing.verified ? (
            <span className={`flex items-center gap-1 rounded-full border border-[#28282F] bg-[#1C1C24] px-2 py-0.5 text-[11px] font-semibold ${ACCENT_TEXT}`}>
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              Verified seller
            </span>
          ) : (
            <span className={`rounded-full border border-[#28282F] bg-[#1C1C24] px-2 py-0.5 text-[11px] font-semibold ${MUTED_TEXT}`}>
              New seller
            </span>
          )}
          <span className="rounded-full border border-[#28282F] bg-[#1C1C24] px-2 py-0.5 text-[11px] font-semibold text-white">
            {discount}% off retail
          </span>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-[19px] font-extrabold text-white">{formatUsd(listing.price)}</span>
          <span className={`text-[13px] line-through ${MUTED_TEXT}`}>{formatUsd(listing.retailPrice)}</span>
        </div>

        <p className={`text-[13px] ${inRange ? ACCENT_TEXT : MUTED_TEXT}`}>
          {inRange ? "Matches every answer you've given so far." : "Outside at least one of your current answers."}
        </p>

        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
          className={`${FOCUS_RING} mt-auto flex items-center justify-between gap-2 rounded-lg border border-[#28282F] px-3 py-2 text-left text-[12.5px] font-semibold text-white`}
        >
          Why this matched
          <ChevronDown
            className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
        <div id={panelId} hidden={!open} className="-mt-1">
          <ul className="flex flex-col gap-1.5 border-t border-[#28282F] pt-2.5">
            {listing.tags.map((tag) => (
              <li key={tag} className={`text-[12.5px] leading-snug ${MUTED_TEXT}`}>
                {tag}
              </li>
            ))}
          </ul>
          <p className={`mt-2 text-[12px] ${MUTED_TEXT}`}>{listing.sellerLine}</p>
        </div>
      </div>
    </article>
  );
}
