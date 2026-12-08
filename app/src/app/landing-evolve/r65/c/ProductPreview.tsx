"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { ArrowDownRight, BadgeCheck, ShieldCheck } from "lucide-react";
import { LISTINGS, TAGS, discountPct, formatUSD, type Listing } from "./data";
import { BODY_14, Folio, Reveal, FOCUS, ACCENT } from "./ui";

const CATEGORY_TAGS = TAGS.filter((t) => t.facet === "category");

/**
 * Product preview: the fixed listing pool, filterable by category — a second, independent
 * interaction from the hero's chip pair (local state, no effect on the overlap device above).
 * Every card carries the same four-badge proof set as the hero's card, as a row below the photo.
 */
export function ProductPreview() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const visible = useMemo(() => {
    if (!activeCategory) return LISTINGS;
    return LISTINGS.filter((l) => l.categoryTagId === activeCategory);
  }, [activeCategory]);

  return (
    <section id="preview" className="border-b border-[#E4E4E7] px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
      <div className="mx-auto w-full max-w-[1240px]">
        <Reveal>
          <div className="flex items-start justify-between gap-6">
            <div className="min-w-0">
              <h2 className="text-[clamp(1.5rem,2.8vw,2.1rem)] font-extrabold tracking-[-0.01em] text-[#18181B]">
                Every listing in the pool carries the same proof.
              </h2>
              <p className={`mt-3 ${BODY_14}`}>
                The same ten listings the overlap above draws from — filter by category to browse
                the pool the set math is actually running against.
              </p>
            </div>
            <Folio n="02" total="05" />
          </div>
        </Reveal>

        <div role="group" aria-label="Filter listings by category" className="mt-6 flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={activeCategory === null}
            onClick={() => setActiveCategory(null)}
            className={`rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${FOCUS}`}
            style={
              activeCategory === null
                ? { backgroundColor: "#18181B", borderColor: "#18181B", color: "#FFFFFF" }
                : { backgroundColor: "#FFFFFF", borderColor: "#E4E4E7", color: "#52525B" }
            }
          >
            All
          </button>
          {CATEGORY_TAGS.map((tag) => (
            <button
              key={tag.id}
              type="button"
              aria-pressed={activeCategory === tag.id}
              onClick={() => setActiveCategory(tag.id)}
              className={`rounded-full border px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${FOCUS}`}
              style={
                activeCategory === tag.id
                  ? { backgroundColor: "#18181B", borderColor: "#18181B", color: "#FFFFFF" }
                  : { backgroundColor: "#FFFFFF", borderColor: "#E4E4E7", color: "#52525B" }
              }
            >
              {tag.label}
            </button>
          ))}
        </div>

        <p aria-live="polite" className="sr-only">
          Showing {visible.length} listing{visible.length === 1 ? "" : "s"}.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((listing, i) => (
            <Reveal key={listing.id} delay={Math.min(i, 4) * 0.05} className="min-w-0">
              <ListingCard listing={listing} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function ListingCard({ listing }: { listing: Listing }) {
  const discount = discountPct(listing);
  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white">
      <div className="relative aspect-[4/3] w-full flex-none bg-[#F4F4F5]">
        <Image
          src={`https://images.unsplash.com/photo-${listing.photoId}?auto=format&fit=crop&w=800&q=70`}
          alt={`${listing.name}, ${listing.conditionLabel.toLowerCase()}, listed on repick`}
          fill
          sizes="(min-width: 1024px) 280px, (min-width: 640px) 45vw, 90vw"
          className="object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="mt-1 truncate text-[15px] font-semibold tracking-[-0.01em] text-[#18181B]">{listing.name}</p>

        <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1 tabular-nums">
          <span className="text-[13px] text-[#71717A] line-through">{formatUSD(listing.priceOriginal)}</span>
          <span className="text-[18px] font-extrabold text-[#18181B]">{formatUSD(listing.priceNow)}</span>
          <span
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold text-white"
            style={{ backgroundColor: ACCENT }}
          >
            <ArrowDownRight className="h-3 w-3" aria-hidden="true" strokeWidth={2.5} />
            {discount}% off
          </span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-[#E4E4E7] px-2.5 py-1 text-[11px] font-semibold tabular-nums text-[#27272A]">
            {listing.matchPct}% AI match
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#E4E4E7] px-2.5 py-1 text-[11px] font-semibold text-[#27272A]">
            <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={2} style={{ color: ACCENT }} />
            {listing.conditionLabel.split(" — ")[0]}
          </span>
          {listing.verified && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#E4E4E7] px-2.5 py-1 text-[11px] font-semibold text-[#27272A]">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={2} style={{ color: ACCENT }} />
              Verified seller
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
