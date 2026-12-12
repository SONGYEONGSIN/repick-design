"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { BadgeCheck, Sparkles } from "lucide-react";
import type { MatchedListing } from "../lib/priceHistory";
import { formatUsd } from "../lib/priceHistory";

export default function ProductCard({ listing }: { listing: MatchedListing }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.32, ease: "easeOut" }}
      whileHover={reduceMotion ? undefined : { y: -4 }}
      className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-white/[0.03] motion-reduce:transform-none"
    >
      {/* Fixed aspect-ratio image container, background reserved before load */}
      <div className="relative aspect-[4/3] w-full bg-zinc-800">
        <Image
          src={`https://images.unsplash.com/photo-${listing.photoId}?auto=format&fit=crop&w=640&h=480&q=80`}
          alt={listing.alt}
          fill
          sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 320px"
          className="object-cover transition-transform duration-300 motion-reduce:transition-none group-hover:scale-[1.04]"
        />
      </div>

      {/* Badge row — a separate row below the photo, never an overlay on it */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-white/10 bg-white/[0.02] px-3 py-2">
        <span className="inline-flex items-center gap-1 rounded-full bg-teal-400/10 px-2 py-0.5 text-[11px] font-normal text-teal-300">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          {listing.matchReason}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold text-[15px] leading-snug text-white">
            {listing.title}
          </h3>
          <span className="shrink-0 rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-normal text-zinc-400">
            {listing.conditionLabel} · {listing.conditionScore}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-[12px] font-normal text-zinc-400">
          <BadgeCheck className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
          <span>{listing.sellerTier}</span>
        </div>

        <div className="mt-auto flex items-baseline gap-2 pt-1">
          <span className="font-semibold text-[18px] text-white">
            {formatUsd(listing.price)}
          </span>
          <span className="text-[13px] font-normal text-zinc-400 line-through">
            {formatUsd(listing.retailPrice)}
          </span>
          <span className="ml-auto rounded-full bg-teal-400 px-2 py-0.5 text-[11px] font-semibold text-[#0B0B0F]">
            −{listing.discountPct}%
          </span>
        </div>
      </div>
    </motion.article>
  );
}
