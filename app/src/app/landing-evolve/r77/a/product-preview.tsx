"use client";

import { motion, useReducedMotion } from "framer-motion";
import { BadgeCheck, ShieldCheck } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { criterionLabel, type CriterionId, type RankedListing } from "./data";

type SortMode = "ranked" | "newest";

interface ProductPreviewProps {
  ranked: RankedListing[];
  order: CriterionId[];
}

function reasoningTag(listing: RankedListing, order: CriterionId[]): string {
  const topId = order[0];
  const label = criterionLabel(topId);
  const sub = listing.scores[topId];
  return listing.rank === 1 ? `Leads on ${label} · ${sub}/100` : `${sub}/100 on ${label}`;
}

export function ProductPreview({ ranked, order }: ProductPreviewProps) {
  const prefersReducedMotion = useReducedMotion();
  const [sort, setSort] = useState<SortMode>("ranked");

  const items = useMemo(() => {
    if (sort === "ranked") return ranked;
    // "Newest arrivals" is a second, independently real sort — ascending days-listed —
    // not a disguised re-run of the ranking math.
    return [...ranked].sort((a, b) => a.daysListed - b.daysListed);
  }, [ranked, sort]);

  return (
    <section
      id="product-preview"
      className="border-t border-zinc-200 px-6 py-24 sm:px-10 lg:px-16 lg:py-28"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[13px] font-normal tracking-[0.28em] text-zinc-500">
              PRODUCT PREVIEW
            </p>
            <h2 className="mt-4 max-w-[26rem] text-[clamp(1.75rem,5vw,2.5rem)] font-extrabold leading-[1.05] tracking-[-0.01em] text-[#111113] font-[family-name:var(--font-display-wide)]">
              Why the AI picked these
            </h2>
          </div>

          <div
            role="group"
            aria-label="Sort listings"
            className="flex w-max gap-1 rounded-[9px] border border-zinc-200 bg-zinc-50 p-1"
          >
            {(
              [
                { id: "ranked", label: "Your ranking" },
                { id: "newest", label: "Newest arrivals" },
              ] as const
            ).map((option) => {
              const selected = sort === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setSort(option.id)}
                  className={`rounded-[6px] px-3 py-1.5 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] focus-visible:ring-offset-1 ${
                    selected
                      ? "bg-white text-[#111113] shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
                      : "text-zinc-500 hover:text-[#111113]"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((listing, index) => (
            <motion.li
              key={listing.id}
              layout={!prefersReducedMotion}
              initial={{ opacity: prefersReducedMotion ? 1 : 0, y: prefersReducedMotion ? 0 : 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: prefersReducedMotion ? 0 : index * 0.06 }}
              className="flex flex-col overflow-hidden rounded-[14px] border border-zinc-200 bg-white"
            >
              {/* Fixed aspect-ratio + reserved background so a failed/slow image load never
                  collapses the card, and badges live in their own row below — never overlaid
                  on the photo — so alt text has nowhere to collide if the image doesn't load. */}
              <div className="relative aspect-[4/3] w-full bg-zinc-100">
                <Image
                  src={listing.image}
                  alt={listing.imageAlt}
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5 border-b border-zinc-100 px-4 py-2.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-1 text-[11px] font-semibold text-[#111113]">
                  Grade {listing.grade}
                </span>
                {listing.verified && (
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold"
                    style={{ background: "#ECFDF5", color: "#047857" }}
                  >
                    <ShieldCheck className="h-3 w-3" aria-hidden="true" />
                    Verified seller
                  </span>
                )}
                <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-1 text-[11px] font-semibold text-[#111113]">
                  −{listing.discountPct}% vs retail
                </span>
              </div>

              <div className="flex flex-1 flex-col px-4 py-4">
                <p className="text-[15px] font-semibold text-[#111113]">{listing.name}</p>
                <p className="mt-0.5 text-[12px] text-zinc-500">
                  {listing.type} · {listing.location}
                </p>

                <p className="mt-2.5 flex items-baseline gap-2">
                  <span className="text-[17px] font-extrabold text-[#111113]">
                    {listing.priceLabel}
                  </span>
                  <span className="text-[12px] text-zinc-500 line-through">
                    {listing.retailLabel}
                  </span>
                </p>

                <div className="mt-3 flex items-center gap-2">
                  <span
                    className="text-[20px] font-extrabold leading-none"
                    style={{ color: listing.rank === 1 ? "#047857" : "#111113" }}
                  >
                    {listing.score}%
                  </span>
                  <span className="text-[11px] leading-[1.3] text-zinc-500">
                    match · ranked #{listing.rank} for your priorities
                  </span>
                </div>

                <p className="mt-2 inline-flex w-max items-center gap-1 rounded-full bg-zinc-50 px-2 py-1 text-[11px] font-semibold text-zinc-600">
                  <BadgeCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
                  {reasoningTag(listing, order)}
                </p>

                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {listing.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full border border-zinc-200 px-2 py-1 text-[11px] text-zinc-600"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>

                <p className="mt-3 text-[12px] leading-[1.4] text-zinc-500">
                  {listing.gradeDetail}
                </p>
              </div>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
