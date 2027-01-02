"use client";

import Image from "next/image";
import { ArrowRight, BadgeCheck, ShieldCheck, Sparkles } from "lucide-react";
import { VennDevice, type Active } from "./VennDevice";
import { discountPct, formatUSD, spotlightListing, unsplash } from "./data";
import type { FilterKey } from "./venn-geometry";
import { ACCENT, ACCENT_SOFT, ACCENT_TEXT, BORDER, FOCUS_RING_ON_INK, INK, MUTED, ON_ACCENT_INK, PROSE_490 } from "./tokens";

export function Hero({
  active,
  onToggle,
}: {
  active: Active;
  onToggle: (key: FilterKey) => void;
}) {
  const listing = spotlightListing(active);
  const discount = discountPct(listing);

  return (
    <section id="top" className="border-b px-5 pb-10 pt-10 sm:px-8 lg:px-12 lg:pb-16 lg:pt-16" style={{ borderColor: BORDER }}>
      <div className="mx-auto w-full max-w-[1180px]">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-10">
          {/* Left: headline, subhead, single CTA */}
          <div className="min-w-0 lg:col-span-5">
            <p className="text-[12px] font-semibold uppercase tracking-[0.28em]" style={{ color: ACCENT_TEXT }}>
              Three checks, one diagram
            </p>
            <h1
              style={{ color: INK }}
              className="[font-family:var(--font-display-grotesk)] mt-4 text-[clamp(2.1rem,1.4rem+3.2vw,3.4rem)] font-bold leading-[1.02] tracking-[-0.02em]"
            >
              See exactly which listings clear every check.
            </h1>
            {/* 490px at 18px body copy -> 490/(0.44*18) ≈ 61.9 chars, well under the 70-char target. */}
            <p className={`${PROSE_490} mt-5 text-[18px] leading-[1.6]`} style={{ color: MUTED }}>
              Condition verified, fair price, fast shipping — toggle any combination and watch
              the real listings behind the circles move, live.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#value"
                className={`inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-semibold transition-transform duration-150 ease-out hover:-translate-y-0.5 motion-reduce:transition-none ${FOCUS_RING_ON_INK}`}
                style={{ backgroundColor: INK, color: "#FFFFFF" }}
              >
                Explore the diagram
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <div className="mt-8">
              <VennDevice active={active} onToggle={onToggle} variant="compact" />
            </div>
          </div>

          {/* Right: the fully-tagged real listing card — the richest, currently-matching proof,
              re-derived live from the same toggle state as the device on the left. Image has a
              fixed aspect-ratio + reserved background color; badges sit in a row below the
              photo, never overlaid on it. */}
          <div className="min-w-0 lg:col-span-7">
            <div className="rounded-3xl border p-4 sm:p-5" style={{ borderColor: BORDER, backgroundColor: "#FAFAFA" }}>
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl" style={{ backgroundColor: "#ECECE9" }}>
                <Image
                  src={unsplash(listing.photoId, 640)}
                  alt={listing.imageAlt}
                  fill
                  sizes="(min-width: 1024px) 560px, 90vw"
                  className="object-cover"
                  priority
                />
              </div>

              <div className="mt-4 flex flex-col gap-1">
                <p className="text-[16px] font-bold" style={{ color: INK }}>
                  {listing.name}
                </p>
                <p className="text-[13px] font-normal leading-[1.5]" style={{ color: MUTED }}>
                  {listing.aiReason}
                </p>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-semibold tabular-nums"
                  style={{ backgroundColor: ACCENT, color: ON_ACCENT_INK }}
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  {listing.matchPct}% match
                </span>
                <span
                  className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[12px] font-semibold"
                  style={{ borderColor: BORDER, color: INK }}
                >
                  <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" style={{ color: ACCENT_TEXT }} />
                  Grade {listing.grade}
                </span>
                <span
                  className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[12px] font-semibold"
                  style={{ borderColor: BORDER, color: INK, backgroundColor: listing.verified ? ACCENT_SOFT : undefined }}
                >
                  <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" style={{ color: ACCENT_TEXT }} />
                  {listing.verified ? "Condition verified" : "Condition self-reported"}
                </span>
                <span
                  className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[12px] font-semibold tabular-nums"
                  style={{ borderColor: BORDER, color: INK }}
                >
                  <span className="line-through" style={{ color: MUTED }}>
                    {formatUSD(listing.priceOriginal)}
                  </span>{" "}
                  {formatUSD(listing.priceNow)} &middot; &minus;{discount}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
