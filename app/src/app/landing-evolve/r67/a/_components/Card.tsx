"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { BadgeCheck, ChevronDown, TrendingDown } from "lucide-react";
import { discountPercent, formatPrice, type Listing } from "../data";

interface CardProps {
  listing: Listing;
  variant?: "compact" | "full";
}

/**
 * One product card, used both inside Hero's own live rail (`compact`) and inside the Product
 * Preview grid (`full`). Badges — match %, condition grade, seller verification, discount — sit in
 * a row below the photo, never as an overlay on top of it, so a failed image load never collides
 * with the browser's default alt-text rendering. The image container reserves its aspect ratio and
 * a background color before `next/image` resolves anything, so a slow photo never collapses the
 * card.
 *
 * The full-match-reason reveal is driven by real state, not a CSS-only `:hover` trick: a button
 * toggles `open`, hovering the card (mouse only) sets the same state, and the two reasons layers
 * are both always mounted at a fixed height and swapped with opacity — so keyboard users get an
 * actual control with `aria-expanded`, and no layout property ever animates.
 */
export function Card({ listing: l, variant = "full" }: CardProps) {
  const discount = discountPercent(l);
  const compact = variant === "compact";
  const [open, setOpen] = useState(false);
  const reasonsId = useId();

  return (
    <article
      onMouseEnter={() => !compact && setOpen(true)}
      onMouseLeave={() => !compact && setOpen(false)}
      className={
        "relative flex shrink-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#13131A] " +
        (compact ? "w-[220px]" : "w-full")
      }
    >
      <div className="relative aspect-[4/3] w-full bg-[#1C1C24]">
        <Image
          src={`${l.image}?auto=format&fit=crop&w=640&q=70`}
          alt={l.imageAlt}
          fill
          sizes={compact ? "220px" : "(min-width: 1024px) 320px, 45vw"}
          className="object-cover"
        />
      </div>

      <div className={"flex flex-1 flex-col gap-2.5 " + (compact ? "p-3" : "p-4")}>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">
            {l.brand}
          </p>
          <h3 className={"font-extrabold leading-tight tracking-[-0.02em] text-white " + (compact ? "text-[14px]" : "text-[16px]")}>
            {l.name}
          </h3>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="font-mono text-[15px] font-extrabold tracking-[0.12em] text-white">
            {formatPrice(l.price)}
          </span>
          <span className="font-mono text-[12px] font-normal tracking-[0.12em] text-[#A1A1AA] line-through">
            {formatPrice(l.retailPrice)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center rounded-full bg-[#E11D48] px-2 py-0.5 text-[11px] font-semibold tracking-[0.02em] text-white">
            {l.match}% match
          </span>
          <span className="inline-flex items-center rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-semibold tracking-[0.02em] text-[#D4D4D8]">
            Grade {l.grade}
          </span>
          {l.verified && (
            <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-semibold tracking-[0.02em] text-[#D4D4D8]">
              <BadgeCheck aria-hidden="true" className="size-3 text-[#FDA4AF]" />
              Verified
            </span>
          )}
          <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-semibold tracking-[0.02em] text-[#D4D4D8]">
            <TrendingDown aria-hidden="true" className="size-3 text-[#FDA4AF]" />
            {discount}% below retail
          </span>
        </div>

        {!compact && (
          <>
            <div className="relative mt-1 min-h-[4.5rem] flex-1">
              <p
                aria-hidden={open}
                className="absolute inset-0 text-[13px] font-normal leading-[1.6] text-[#A1A1AA] opacity-100 transition-opacity duration-200 motion-reduce:transition-none"
                style={{ opacity: open ? 0 : 1 }}
              >
                {l.blurb}
              </p>
              <ul
                id={reasonsId}
                aria-hidden={!open}
                className="absolute inset-0 flex flex-col gap-1 opacity-0 transition-opacity duration-200 motion-reduce:transition-none"
                style={{ opacity: open ? 1 : 0 }}
              >
                {l.matchReasons.map((reason, i) => (
                  <li key={i} className="flex gap-1.5 text-[12.5px] font-normal leading-[1.5] text-[#D4D4D8]">
                    <span aria-hidden="true" className="mt-[2px] text-[#FDA4AF]">
                      &bull;
                    </span>
                    {reason}
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              aria-expanded={open}
              aria-controls={reasonsId}
              onClick={() => setOpen((v) => !v)}
              className="inline-flex items-center gap-1 self-start text-[12px] font-semibold tracking-[0.02em] text-[#FDA4AF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FDA4AF]"
            >
              {open ? "Hide why it matched" : "Why this matched"}
              <ChevronDown
                aria-hidden="true"
                className={"size-3.5 transition-transform duration-200 motion-reduce:transition-none" + (open ? " rotate-180" : "")}
              />
            </button>
          </>
        )}
      </div>
    </article>
  );
}
