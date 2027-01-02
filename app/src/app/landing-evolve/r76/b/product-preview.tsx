"use client";

import { Watch, BadgeCheck, Tag } from "lucide-react";
import Reveal from "./reveal";
import { LISTINGS, discountPercent } from "./data";

function ListingCard({ listing, index }: { listing: (typeof LISTINGS)[number]; index: number }) {
  const discount = discountPercent(listing);

  return (
    <Reveal delay={index * 0.06} className="min-w-0">
      <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white">
        {/* Fixed aspect-ratio illustration slot — flat icon, no photo, no gradient fill. */}
        <div className="relative flex aspect-[4/3] w-full items-center justify-center bg-zinc-100">
          <Watch className="h-14 w-14 text-zinc-400" aria-hidden="true" />
        </div>

        {/* Badges live in their own row below the illustration, never layered on top of it. */}
        <div className="flex flex-wrap items-center gap-2 border-b border-zinc-100 px-5 pt-4 pb-3">
          <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-semibold text-zinc-700">
            Grade {listing.conditionGrade}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#EEEAFB] px-2.5 py-1 text-[11px] font-semibold text-[#4338CA]">
            <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {listing.verificationLabel}
          </span>
        </div>

        <div className="flex flex-1 flex-col gap-3 px-5 py-4">
          <div>
            <h3 className="text-base font-semibold text-zinc-900">{listing.name}</h3>
            <p className="text-sm font-normal text-zinc-500">
              {listing.size} · <span className="tabular-nums">{listing.matchPercent}%</span> match
              to saved search
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {listing.matchTags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-full border border-zinc-200 px-2 py-0.5 text-[11px] font-semibold text-zinc-600"
              >
                <Tag className="h-3 w-3" aria-hidden="true" />
                {tag}
              </span>
            ))}
          </div>

          <div className="mt-auto flex items-baseline gap-2">
            <span className="text-xl font-extrabold tabular-nums text-zinc-900">
              ${listing.priceUsd}
            </span>
            <span className="text-sm font-normal tabular-nums text-zinc-500 line-through">
              ${listing.originalUsd}
            </span>
            <span className="text-xs font-semibold tabular-nums text-[#4338CA]">
              -{discount}%
            </span>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

export default function ProductPreview() {
  return (
    <section className="bg-white py-24">
      <div className="mx-auto w-full max-w-[1180px] px-6 lg:px-10">
        <Reveal>
          <p
            style={{ letterSpacing: "0.16em" }}
            className="text-xs font-semibold uppercase text-zinc-500"
          >
            01 — Every node in the network
          </p>
          <h2 className="mt-3 max-w-xl text-[clamp(1.6rem,3vw,2.2rem)] font-extrabold tracking-[-0.02em] text-zinc-900">
            The same five watches, laid out as cards
          </h2>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {LISTINGS.map((listing, index) => (
            <ListingCard key={listing.id} listing={listing} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
