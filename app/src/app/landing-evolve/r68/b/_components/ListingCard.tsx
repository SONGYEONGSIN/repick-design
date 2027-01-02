"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { ChevronDown, ShieldCheck, ShieldQuestion, TrendingDown } from "lucide-react";
import { discountPercent, formatPrice, type EnrichedListing } from "../data";

/**
 * The deeper proof surface. The image sits in its own reserved `aspect-[4/3]` box with a background
 * color set before `next/image` resolves anything, so a slow load never collapses the card — and
 * every badge sits in a plain row *below* that box, never layered on top of the photo, so a failed
 * image's default alt text has nowhere to collide with a badge.
 */
export function ListingCard({ listing: l }: { listing: EnrichedListing }) {
  const discount = discountPercent(l);
  const [open, setOpen] = useState(false);
  const reasonsId = useId();

  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#111116]">
      <div className="relative aspect-[4/3] w-full bg-[#1C1C24]">
        <Image
          src={`${l.image}?auto=format&fit=crop&w=640&q=70`}
          alt={l.imageAlt}
          fill
          sizes="(min-width: 1024px) 360px, 90vw"
          className="object-cover"
        />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">{l.brand}</p>
          <h3 className="truncate text-[16px] font-extrabold leading-tight tracking-[-0.02em] text-white">
            {l.name}
          </h3>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="font-mono text-[16px] font-extrabold tracking-[0.12em] text-white">
            {formatPrice(l.price)}
          </span>
          <span className="font-mono text-[12px] font-normal tracking-[0.12em] text-[#A1A1AA] line-through">
            {formatPrice(l.retailPrice)}
          </span>
        </div>

        <dl className="grid grid-cols-2 gap-x-3 gap-y-2 border-y border-white/10 py-3 text-[12px]">
          <dt className="font-semibold tracking-[0.02em] text-[#A1A1AA]">Match</dt>
          <dd className="text-right font-mono font-extrabold tracking-[0.12em] text-white">{l.matchPercent}%</dd>

          <dt className="font-semibold tracking-[0.02em] text-[#A1A1AA]">Condition grade</dt>
          <dd className="text-right font-mono font-extrabold tracking-[0.12em] text-white">{l.grade}</dd>

          <dt className="flex items-center gap-1.5 font-semibold tracking-[0.02em] text-[#A1A1AA]">
            {l.verified ? (
              <ShieldCheck aria-hidden="true" className="size-3.5 text-[#FBBF24]" />
            ) : (
              <ShieldQuestion aria-hidden="true" className="size-3.5 text-[#FBBF24]" />
            )}
            Verification
          </dt>
          <dd className="text-right font-semibold tracking-[0.02em] text-white">
            {l.verified ? "Verified" : "Unverified"}
          </dd>

          <dt className="flex items-center gap-1.5 font-semibold tracking-[0.02em] text-[#A1A1AA]">
            <TrendingDown aria-hidden="true" className="size-3.5 text-[#FBBF24]" />
            Discount
          </dt>
          <dd className="text-right font-mono font-extrabold tracking-[0.12em] text-white">{discount}%</dd>
        </dl>

        <div id={reasonsId} className="min-h-[4.75rem] flex-1">
          <p className="text-[13px] font-normal leading-[1.6] text-[#A1A1AA]">
            Seller says: &ldquo;{l.sellerClaim}&rdquo;
          </p>
          {open && (
            <ul className="mt-2 flex flex-col gap-1">
              {l.matchReasons.map((reason) => (
                <li key={reason} className="flex gap-1.5 text-[12.5px] font-normal leading-[1.5] text-[#D4D4D8]">
                  <span aria-hidden="true" className="mt-[2px] text-[#FBBF24]">
                    &bull;
                  </span>
                  {reason}
                </li>
              ))}
              <li className="flex gap-1.5 text-[12.5px] font-normal leading-[1.5] text-[#D4D4D8]">
                <span aria-hidden="true" className="mt-[2px] text-[#FBBF24]">
                  &bull;
                </span>
                repick found: {l.verifiedNote}
              </li>
            </ul>
          )}
        </div>

        <button
          type="button"
          aria-expanded={open}
          aria-controls={reasonsId}
          onClick={() => setOpen((v) => !v)}
          className="inline-flex min-h-6 items-center gap-1 self-start py-1 text-[12px] font-semibold tracking-[0.02em] text-[#FBBF24] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FBBF24]"
        >
          {open ? "Hide the full reasoning" : "Why this matched"}
          <ChevronDown
            aria-hidden="true"
            className={"size-3.5 transition-transform duration-200 motion-reduce:transition-none" + (open ? " rotate-180" : "")}
          />
        </button>
      </div>
    </article>
  );
}
