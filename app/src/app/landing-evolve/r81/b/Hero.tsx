"use client";

import Image from "next/image";
import { ArrowRight, BadgeCheck, ShieldCheck, Sparkles } from "lucide-react";
import { SegmentedControl } from "./SegmentedControl";
import {
  CATEGORIES,
  discountPctOf,
  gradeOf,
  heroSnippet,
  matchPercentOf,
  priceOf,
  RETAIL_NEW,
  type InspectionState,
  type WearId,
} from "./data";
import { ACCENT, ACCENT_INK, DISPLAY_FONT, FOCUS } from "./tokens";

function unsplash(photoId: string, width: number): string {
  return `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=${width}&q=80`;
}

const HERO_PHOTO_ID = "1516035069371-29a1b244cc32";

export function Hero({
  state,
  onChange,
}: {
  state: InspectionState;
  onChange: (id: string, wear: WearId) => void;
}) {
  const { grade, gradeLabel } = gradeOf(state);
  const price = priceOf(state);
  const discount = discountPctOf(price);
  const match = matchPercentOf(state);

  return (
    <section id="top" className="relative bg-[#0B0B0F] pb-20 pt-14 md:pt-20">
      <div className="mx-auto max-w-[1180px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8">
          {/* Left: headline, sub, single CTA, and the manipulation control
              itself — three compact wear selectors that drive both this
              card's stats AND the full valuation memo further down the page
              from the very same lifted state. */}
          <div className="min-w-0 md:col-span-7">
            <p className="text-[12px] font-semibold uppercase tracking-[0.28em] text-[#84CC16]">
              AI-verified secondhand gear
            </p>
            <h1
              style={DISPLAY_FONT}
              className="mt-5 max-w-[15ch] text-[clamp(2.25rem,1.55rem+3vw,3.25rem)] font-bold leading-[0.98] tracking-[-0.02em] text-[#F5F5F7] lg:text-[clamp(3rem,1.3rem+3.8vw,4.75rem)]"
            >
              A listing memo, not a guess.
            </h1>
            {/* 520px at 17px body copy -> 520/(0.44*17) ≈ 69.5 chars, under
                the 75-char cap (tokens.ts proseWidthPx). */}
            <p className="mt-6 max-w-[520px] text-[17px] leading-[1.6] text-[#A1A1AA]">
              Every repick listing ships with an AI inspection memo: one
              line item per wear point, a computed grade, and a price that
              updates the moment any of it changes — nothing here is typed
              in by hand.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#value"
                className={`inline-flex items-center gap-2 rounded-full bg-[#84CC16] px-6 py-3.5 text-[15px] font-semibold text-[#0B0B0F] transition-transform duration-150 ease-out hover:-translate-y-0.5 motion-reduce:transition-none ${FOCUS}`}
              >
                Read the full memo
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <div className="mt-9 flex flex-col gap-3">
              <p
                id="hero-wear-label"
                className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]"
              >
                Try it — adjust the inspection
              </p>
              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-labelledby="hero-wear-label"
              >
                {CATEGORIES.map((c) => (
                  <SegmentedControl
                    key={c.id}
                    categoryId={c.id}
                    scope="hero"
                    label={c.title}
                    value={state[c.id]}
                    onChange={onChange}
                    size="sm"
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Right: the fully-tagged listing card — image with a reserved
              aspect-ratio box, badges in a row BELOW the photo (never
              overlaid on it), and a live one-line memo snippet. */}
          <div className="min-w-0 md:col-span-5">
            <div className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-[#141419] p-4">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#1C1C22]">
                <Image
                  src={unsplash(HERO_PHOTO_ID, 560)}
                  alt="Mirrorless camera body with a zoom lens resting on a wooden table"
                  fill
                  sizes="(min-width: 768px) 420px, 90vw"
                  className="object-cover"
                  priority
                />
              </div>

              <div>
                <p className="text-[15px] font-bold text-[#F5F5F7]">
                  Canon EOS R6 Mark II + RF 24-105mm kit
                </p>
                <p className="mt-1 text-[13px] leading-[1.5] text-[#A1A1AA] tabular-nums">
                  {heroSnippet(state)}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums"
                  style={{ backgroundColor: ACCENT, color: ACCENT_INK }}
                >
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  {match}% match
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-semibold text-[#F5F5F7]">
                  <BadgeCheck className="h-3 w-3 text-[#84CC16]" aria-hidden="true" />
                  Grade {grade} &middot; {gradeLabel}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-semibold text-[#F5F5F7]">
                  <ShieldCheck className="h-3 w-3 text-[#84CC16]" aria-hidden="true" />
                  Verified seller
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-0.5 text-[11px] font-semibold tabular-nums text-[#F5F5F7]">
                  <span className="text-[#A1A1AA] line-through">${RETAIL_NEW}</span> $
                  {price} &middot; &minus;{discount}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
