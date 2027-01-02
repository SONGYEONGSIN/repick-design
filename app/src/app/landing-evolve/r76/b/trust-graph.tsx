"use client";

import { LISTINGS, edgeOpacity, edgeWidth } from "./data";

const ACCENT_INK = "#4338CA";
const CENTER = 50;
const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4338CA]";

type TrustGraphProps = {
  selectedId: string;
  onSelect: (id: string) => void;
};

/**
 * The seller's network: one fixed center node, five satellite listings at hand-placed pentagon
 * coordinates. The SVG underneath is purely decorative (edges + node fills, aria-hidden) — every
 * interactive path runs through the real <button> elements layered on top at the same percentage
 * coordinates, so the graph is operable without a pointer and the hit targets stay a fixed 44px
 * regardless of how small the dot drawn underneath them is.
 */
export default function TrustGraph({ selectedId, onSelect }: TrustGraphProps) {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[320px]">
      <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 h-full w-full">
        {LISTINGS.map((listing) => {
          const isSelected = listing.id === selectedId;
          const width = edgeWidth(listing.trustWeight);
          const resting = edgeOpacity(listing.trustWeight);
          return (
            <line
              key={listing.id}
              x1={CENTER}
              y1={CENTER}
              x2={listing.x}
              y2={listing.y}
              stroke={isSelected ? ACCENT_INK : "#A1A1AA"}
              strokeWidth={isSelected ? Math.round((width + 1.3) * 100) / 100 : width}
              strokeOpacity={isSelected ? 1 : Math.round(resting * 0.55 * 100) / 100}
              strokeLinecap="round"
            />
          );
        })}

        {LISTINGS.map((listing) => {
          const isSelected = listing.id === selectedId;
          return (
            <circle
              key={listing.id}
              cx={listing.x}
              cy={listing.y}
              r={isSelected ? 7.6 : 5.4}
              fill={isSelected ? ACCENT_INK : "#FFFFFF"}
              stroke={isSelected ? ACCENT_INK : "#A1A1AA"}
              strokeWidth={isSelected ? 0 : 1.3}
            />
          );
        })}

        <circle cx={CENTER} cy={CENTER} r={10.5} fill="#18181B" />
      </svg>

      <div
        className="pointer-events-none absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center text-center leading-none"
        style={{ left: `${CENTER}%`, top: `${CENTER}%`, width: "21%" }}
        aria-hidden="true"
      >
        <span className="text-[9px] font-semibold tracking-[0.04em] text-white">Seller</span>
      </div>

      {LISTINGS.map((listing) => {
        const isSelected = listing.id === selectedId;
        return (
          <button
            key={listing.id}
            type="button"
            onClick={() => onSelect(listing.id)}
            className={[
              "absolute flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-[11px] font-semibold tabular-nums transition-colors",
              FOCUS_RING,
              isSelected ? "text-white" : "text-zinc-700 hover:text-zinc-900",
            ].join(" ")}
            style={{ left: `${listing.x}%`, top: `${listing.y}%` }}
          >
            <span aria-hidden="true">{listing.shortCode}</span>
            <span className="sr-only">
              {listing.name} — trust weight {listing.trustWeight} of 100
              {isSelected ? ", currently selected" : ", select to inspect"}
            </span>
          </button>
        );
      })}
    </div>
  );
}
