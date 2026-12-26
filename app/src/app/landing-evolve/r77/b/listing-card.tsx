"use client";

import { useId, useState, type ReactNode } from "react";
import Image from "next/image";
import { ChevronDown, ChevronUp, ShieldCheck, Sparkles, Tag as TagIcon } from "lucide-react";
import type { Listing } from "./data";
import { retailDiscountPct, formatUsd } from "./data";
import { ACCENT, FOCUS_RING, INK } from "./tokens";

// The non-swipe secondary showcase of the same card design — static, no drag, used in the
// "more matches like these" grid further down the page. Same badge-placement rules as the deck
// card: a bottom scrim bar fixed to the photo frame's edge, never an overlay near a corner where
// a failed-image's free-flowing alt text could collide with it, and a fixed aspect-ratio + bg
// color on the image container so a slow/failed load never collapses the grid.
export function ListingCard({ listing }: { listing: Listing }) {
  const [reasoningOpen, setReasoningOpen] = useState(false);
  const reasoningId = useId();
  const discountPct = retailDiscountPct(listing);

  return (
    <article className="flex flex-col rounded-2xl border border-zinc-200 bg-white p-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-zinc-100">
        <Image
          src={`https://images.unsplash.com/photo-${listing.image.id}?w=480&h=360&fit=crop&q=80`}
          alt={listing.image.alt}
          fill
          sizes="(min-width: 1024px) 300px, (min-width: 640px) 45vw, 88vw"
          className="object-cover"
        />
        <div
          className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 px-3 py-2"
          style={{ backgroundColor: "rgba(21, 19, 26, 0.72)" }}
        >
          <span className="text-[12px] font-extrabold text-white">{listing.matchPct}% match</span>
          <span className="text-[11px] font-semibold text-white/85">Grade {listing.conditionGrade}</span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <Chip icon={<ShieldCheck className="h-3 w-3" aria-hidden="true" style={{ color: ACCENT }} />}>
          {listing.verification}
        </Chip>
        <Chip icon={<TagIcon className="h-3 w-3" aria-hidden="true" style={{ color: ACCENT }} />} tone="accent">
          {discountPct}% below retail
        </Chip>
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[14px] font-extrabold" style={{ color: INK }}>
            {listing.name}
          </p>
          <p className="text-[12px] font-normal text-zinc-500">
            {listing.era} &middot; {listing.category}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[14px] font-extrabold" style={{ color: INK }}>
            {formatUsd(listing.price)}
          </p>
          <p className="text-[11px] font-normal text-zinc-500 line-through">{formatUsd(listing.retailPrice)}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setReasoningOpen((open) => !open)}
        aria-expanded={reasoningOpen}
        aria-controls={reasoningId}
        className={`mt-2 inline-flex min-h-9 items-center gap-1 self-start rounded-full px-2 text-[12px] font-semibold text-zinc-600 transition-colors duration-150 hover:bg-zinc-100 hover:text-zinc-900 ${FOCUS_RING}`}
      >
        {reasoningOpen ? <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" /> : <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />}
        Why the AI picked this
      </button>

      {reasoningOpen && (
        <ul id={reasoningId} className="mt-1 space-y-1 text-[13px] font-normal leading-[1.55] text-zinc-600">
          {listing.reasoning.map((line) => (
            <li key={line} className="flex gap-1.5">
              <Sparkles className="mt-[2px] h-3 w-3 shrink-0" aria-hidden="true" style={{ color: ACCENT }} />
              {line}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

function Chip({ children, icon, tone = "neutral" }: { children: ReactNode; icon?: ReactNode; tone?: "neutral" | "accent" }) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full border border-zinc-200 px-2 py-1 text-[11px] font-semibold text-zinc-700"
      style={tone === "accent" ? { color: ACCENT, borderColor: "rgba(225, 29, 72, 0.25)" } : undefined}
    >
      {icon}
      {children}
    </span>
  );
}
