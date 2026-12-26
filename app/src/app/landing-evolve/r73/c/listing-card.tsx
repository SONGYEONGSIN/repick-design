"use client";

import { Bike, ShieldAlert, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { discountPct, formatCurrency, type Listing } from "./data";
import { CARD_SURFACE, CHIP, CHIP_ACCENT, DISCLOSURE_BTN } from "./ui";

// Every card gets the same flat bike glyph rather than a photo. Product photography for five
// specific listings would mean either a remote host this sandbox can't guarantee is reachable, or
// five hand-picked stock photos that still wouldn't be *these* bikes — an SVG badge makes no promise
// a real photo would have to keep, and it can't 404.
function BikeTile({ verified }: { verified: boolean }) {
  return (
    <div className="relative flex aspect-[4/3] w-full items-center justify-center bg-zinc-900">
      <Bike aria-hidden="true" className="h-14 w-14 text-zinc-700" strokeWidth={1.5} />
      {!verified ? (
        <div className="absolute inset-x-0 bottom-0 flex items-center gap-1.5 bg-[#0B0B0F]/90 px-3 py-1.5">
          <ShieldAlert aria-hidden="true" className="h-3 w-3 shrink-0 text-zinc-300" />
          <span className="text-[11px] font-semibold text-zinc-300">Verification pending</span>
        </div>
      ) : null}
    </div>
  );
}

export function ListingCard({ listing }: { listing: Listing }) {
  const [expanded, setExpanded] = useState(false);
  const discount = discountPct(listing);
  const reasoningId = `reasoning-${listing.id}`;

  return (
    <div className={`${CARD_SURFACE} min-w-0 overflow-hidden`}>
      {/* The verification note sits in its own scrim strip at the bottom of the frame, never
          floating raw over the glyph — if this were a real photo and it failed to load, the
          browser's alt text would wrap freely through this exact area, so nothing here can ever
          collide with it. */}
      <BikeTile verified={listing.verified} />
      <div className="p-5">
        <h3 className="text-base font-semibold text-zinc-50">{listing.title}</h3>
        <div className="mt-2 flex flex-wrap items-baseline gap-2">
          <span className="tabular-nums text-xl font-extrabold text-white">
            {formatCurrency(listing.price)}
          </span>
          <span className="tabular-nums text-sm font-normal text-zinc-400 line-through">
            {formatCurrency(listing.retail)}
          </span>
          <span className="tabular-nums text-sm font-semibold text-[#38BDF8]">{discount}% off</span>
        </div>

        <div className="mt-4 flex min-w-0 flex-wrap gap-1.5">
          <span className={CHIP}>
            <span className="tabular-nums">{listing.matchPct}%</span> match
          </span>
          <span className={CHIP}>{listing.grade}</span>
          {listing.verified ? (
            <span className={CHIP_ACCENT}>
              <ShieldCheck aria-hidden="true" className="h-3 w-3" />
              Verified seller
            </span>
          ) : (
            <span className={CHIP}>
              <ShieldAlert aria-hidden="true" className="h-3 w-3" />
              Pending check
            </span>
          )}
        </div>

        <button
          type="button"
          className={`${DISCLOSURE_BTN} mt-4`}
          aria-expanded={expanded}
          aria-controls={reasoningId}
          onClick={() => setExpanded((value) => !value)}
        >
          {expanded ? "Hide AI match reasoning" : "Show AI match reasoning"}
        </button>

        {expanded ? (
          <ul id={reasoningId} className="mt-3 space-y-1.5">
            {listing.matchTags.map((tag) => (
              <li key={tag} className="flex gap-2 text-sm font-normal leading-relaxed text-zinc-300">
                <span aria-hidden="true" className="text-[#38BDF8]">
                  &bull;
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
