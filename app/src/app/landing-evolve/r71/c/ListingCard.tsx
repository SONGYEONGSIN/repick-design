"use client";

// One listing's rich card -- photo, then a badge row BELOW the photo (grade, verification,
// discount), then the three AI-match-reasoning tags, then a disclosure that shows exactly how
// this listing's current score was built out of the four weighted criteria. Badges never sit as
// an overlay on the photo itself: a seller's verification badge isn't photographic content, and
// an overlay also doesn't survive a slow/failed image load, where it would sit on top of nothing
// but the alt text.

import { useId, useState } from "react";
import Image from "next/image";
import { ChevronDown, ShieldCheck } from "lucide-react";
import { GRADE_LABEL, type Listing } from "./data";
import type { ScoredListing } from "./scoring";
import { ACCENT_FILL, ACCENT_TEXT, BORDER_CLASS, FOCUS_RING, MUTED_TEXT, ON_ACCENT_FILL_TEXT, SURFACE_CLASS } from "./tokens";

function discountPercent(listing: Listing): number {
  return Math.round(100 * (1 - listing.price / listing.retailPrice));
}

interface ListingCardProps {
  scored: ScoredListing;
  rank: number;
  compact?: boolean;
}

export function ListingCard({ scored, rank, compact = false }: ListingCardProps) {
  const { listing, score, contributions } = scored;
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const discount = discountPercent(listing);

  return (
    <article className={`${SURFACE_CLASS} ${BORDER_CLASS} flex min-w-0 flex-col overflow-hidden rounded-2xl border`}>
      <div className={`relative w-full shrink-0 bg-[#1C1C24] ${compact ? "aspect-[16/9]" : "aspect-[4/3]"}`}>
        <Image
          src={`https://images.unsplash.com/photo-${listing.photoId}?q=80&w=640&auto=format&fit=crop`}
          alt={listing.alt}
          fill
          sizes={compact ? "(min-width: 1024px) 220px, 70vw" : "(min-width: 1024px) 300px, 90vw"}
          className="object-cover"
        />
      </div>

      {/* Rank badge sits in its own row directly under the photo, never layered on top of it. */}
      <div className="flex items-center justify-between px-4 pt-3 sm:px-5">
        <span className={`${ACCENT_FILL} ${ON_ACCENT_FILL_TEXT} rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums`}>
          #{rank} match
        </span>
        <p className={`text-[11px] uppercase tracking-[0.16em] ${MUTED_TEXT}`}>{listing.category}</p>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4 pt-2 sm:px-5 sm:pb-5">
        <div className="min-w-0">
          {/* Not a heading -- this card renders inside the hero (after the h1, before any h2)
              as well as inside the catalog section (after its own h2), and a heading level that
              is correct in one place skips a level in the other. The listing name is already
              announced as the card's accessible context through the surrounding article. */}
          <p className="truncate text-[16px] font-semibold leading-snug text-white sm:text-[17px]">{listing.name}</p>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-[19px] font-extrabold tabular-nums text-white">${listing.price.toLocaleString()}</span>
          <span className={`text-[13px] tabular-nums line-through ${MUTED_TEXT}`}>${listing.retailPrice.toLocaleString()}</span>
          <span className="text-[12px] font-semibold tabular-nums text-[#7DD3FC]">&minus;{discount}%</span>
        </div>

        {/* Badge row -- separate from the photo, never an overlay. */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`${BORDER_CLASS} rounded-full border px-2.5 py-1 text-[11px] font-semibold text-white`}>
            {GRADE_LABEL[listing.grade]} condition
          </span>
          {listing.verified ? (
            <span className="flex items-center gap-1 rounded-full border border-[#7DD3FC]/40 px-2.5 py-1 text-[11px] font-semibold text-[#7DD3FC]">
              <ShieldCheck size={12} strokeWidth={2.5} aria-hidden="true" />
              Verified seller
            </span>
          ) : (
            <span className={`${BORDER_CLASS} rounded-full border px-2.5 py-1 text-[11px] font-semibold ${MUTED_TEXT}`}>
              Unverified seller
            </span>
          )}
          <span className={`${BORDER_CLASS} rounded-full border px-2.5 py-1 text-[11px] font-semibold ${MUTED_TEXT}`}>
            {listing.leadDays === 0 ? "Ships today" : `${listing.leadDays}-day ship`}
          </span>
        </div>

        {!compact && <p className={`text-[12px] ${MUTED_TEXT}`}>{listing.trustLine} &middot; trust composite {listing.trustScore}/100</p>}

        <ul className="flex flex-col gap-1">
          {(compact ? listing.tags.slice(0, 1) : listing.tags).map((tag) => (
            <li key={tag} className={`flex gap-1.5 text-[12.5px] leading-snug ${MUTED_TEXT}`}>
              <span aria-hidden="true" className="text-[#7DD3FC]">
                &middot;
              </span>
              {tag}
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-1">
          {compact ? (
            <p className={`text-[12.5px] font-semibold ${ACCENT_TEXT}`}>Match score {Math.round(score)}</p>
          ) : (
            <>
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls={panelId}
                className={`${FOCUS_RING} flex w-full items-center justify-between gap-2 rounded-lg px-1 py-1 text-left text-[12.5px] font-semibold ${ACCENT_TEXT}`}
              >
                <span>Match score {Math.round(score)} &mdash; show the math</span>
                <ChevronDown
                  size={16}
                  strokeWidth={2.5}
                  aria-hidden="true"
                  className={`shrink-0 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
                />
              </button>
              {open && (
                <div id={panelId} className="mt-2 flex flex-col gap-1.5">
                  {contributions.map((c) => (
                    <div key={c.key} className="flex min-w-0 items-center gap-2">
                      <span className={`w-[108px] shrink-0 truncate text-[11px] ${MUTED_TEXT}`}>{c.label}</span>
                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#28282F]">
                        <span
                          className="block h-full rounded-full bg-[#0EA5E9]"
                          style={{ width: `${Math.round(c.subscore)}%` }}
                        />
                      </span>
                      <span className="w-[72px] shrink-0 text-right text-[11px] tabular-nums text-white">
                        &times;{c.weight} = {c.points.toFixed(1)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  );
}
