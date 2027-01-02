"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import { BadgeCheck, ChevronDown, Tag } from "lucide-react";
import Reveal from "./reveal";
import { LISTINGS, getRegion } from "./data";

function ListingCard({ listing, index }: { listing: (typeof LISTINGS)[number]; index: number }) {
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const region = getRegion(listing.regionId);
  const detailId = `verification-${listing.id}`;
  const discount = Math.round(((listing.originalUsd - listing.priceUsd) / listing.originalUsd) * 100);

  return (
    <Reveal delay={index * 0.06} className="min-w-0">
      <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white">
        <div className="relative aspect-[4/3] w-full bg-zinc-100">
          <Image
            src={listing.imageSrc}
            alt={listing.imageAlt}
            fill
            sizes="(min-width: 1024px) 33vw, 100vw"
            style={{ objectFit: "cover" }}
          />
        </div>

        {/* Badges live in their own row below the photo, never layered on top of it. */}
        <div className="flex flex-wrap items-center gap-2 border-b border-zinc-100 px-5 pt-4 pb-3">
          <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-semibold text-zinc-700">
            Grade {listing.grade}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-700">
            <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
            Verified seller
          </span>
        </div>

        <div className="flex flex-1 flex-col gap-3 px-5 py-4">
          <div>
            <h3 className="text-base font-semibold text-zinc-900">{listing.name}</h3>
            <p className="text-sm font-normal text-zinc-500">
              {listing.size} · Near {region.name}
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
            <span className="text-xs font-semibold tabular-nums text-rose-700">
              -{discount}%
            </span>
          </div>

          <button
            type="button"
            aria-expanded={open}
            aria-controls={detailId}
            onClick={() => setOpen((v) => !v)}
            className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-left text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
          >
            View verification details
            <ChevronDown
              className={["h-4 w-4 transition-transform motion-reduce:transition-none", open ? "rotate-180" : "rotate-0"].join(" ")}
              aria-hidden="true"
            />
          </button>

          <AnimatePresence initial={false}>
            {open ? (
              reduceMotion ? (
                <p id={detailId} className="text-sm font-normal leading-[1.6] text-zinc-600">
                  {listing.verificationNote}
                </p>
              ) : (
                <motion.p
                  id={detailId}
                  initial="hidden"
                  animate="visible"
                  exit="hidden"
                  variants={{
                    hidden: { opacity: 0, y: -4, transition: { duration: 0.15, ease: "easeIn" } },
                    visible: { opacity: 1, y: 0, transition: { duration: 0.22, ease: "easeOut" } },
                  }}
                  className="text-sm font-normal leading-[1.6] text-zinc-600"
                >
                  {listing.verificationNote}
                </motion.p>
              )
            ) : null}
          </AnimatePresence>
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
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
            01 — Live listings
          </p>
          <h2 className="mt-3 max-w-xl text-[clamp(1.6rem,3vw,2.2rem)] font-extrabold tracking-[-0.02em] text-zinc-900">
            Every listing carries its own paper trail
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
