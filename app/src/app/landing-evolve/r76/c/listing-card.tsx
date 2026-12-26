"use client";

import { Aperture, Camera, MonitorPlay, ShieldCheck, ShieldOff } from "lucide-react";
import type { ComponentType } from "react";
import { discountPercent, type IconKey, type Listing } from "./data";
import { ROSE, ROSE_BRIGHT } from "./tokens";

// Drone has no dedicated lucide glyph in this icon set, so it borrows Aperture's circular motif —
// deliberately picked to stay geometric and flat rather than a line-art/blueprint rendering.
const ICONS: Record<IconKey, ComponentType<{ className?: string; "aria-hidden"?: boolean }>> = {
  camera: Camera,
  lens: Aperture,
  drone: Aperture,
  deck: MonitorPlay,
};

/**
 * One graded listing with all four proof badges — match percent, condition grade, seller
 * verification, and the before/after discount. Badges sit in their own row under the thumbnail,
 * never printed over it, so nothing depends on an image ever loading.
 */
export function ListingCard({ listing, compact = false }: { listing: Listing; compact?: boolean }) {
  const Icon = ICONS[listing.icon];
  const pct = discountPercent(listing);

  return (
    <div className="flex h-full flex-col rounded-2xl border border-zinc-800 bg-zinc-950/60 p-4">
      <div
        className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-zinc-900"
        aria-hidden="true"
      >
        <Icon aria-hidden className="h-10 w-10 text-zinc-600" />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span
          className="rounded-full px-2 py-0.5 text-[11px] font-semibold text-white"
          style={{ backgroundColor: ROSE }}
        >
          {listing.matchPercent}% match
        </span>
        <span className="rounded-full border border-zinc-700 px-2 py-0.5 text-[11px] font-semibold text-zinc-300">
          {listing.grade}
        </span>
        {listing.verified ? (
          <span className="inline-flex items-center gap-1 rounded-full border border-zinc-700 px-2 py-0.5 text-[11px] font-semibold text-zinc-300">
            <ShieldCheck aria-hidden="true" className="h-3 w-3" style={{ color: ROSE_BRIGHT }} />
            Verified seller
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-full border border-zinc-800 px-2 py-0.5 text-[11px] font-semibold text-zinc-400">
            <ShieldOff aria-hidden="true" className="h-3 w-3" />
            Unverified seller
          </span>
        )}
      </div>

      {/* A card headline reads as part of the document outline only where it follows an h2 in
          the surrounding section — the hero's copy of this card sits before any h2 exists yet,
          so this stays a styled paragraph rather than a heading tag that would skip a level. */}
      <p className={`mt-3 font-semibold text-white ${compact ? "text-sm" : "text-base"}`}>
        {listing.title}
      </p>
      <p className="mt-1 text-xs text-zinc-400">{listing.subtitle}</p>

      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-lg font-extrabold tabular-nums text-white">
          ${listing.priceAfter.toLocaleString("en-US")}
        </span>
        <span className="text-xs tabular-nums text-zinc-400 line-through">
          ${listing.priceBefore.toLocaleString("en-US")}
        </span>
        <span className="text-xs font-semibold tabular-nums" style={{ color: ROSE_BRIGHT }}>
          -{pct}%
        </span>
      </div>
    </div>
  );
}
