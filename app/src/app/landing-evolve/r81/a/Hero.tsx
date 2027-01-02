"use client";

import Image from "next/image";
import { ArrowRight, BadgeCheck, ShieldCheck, Sparkles } from "lucide-react";
import { useId } from "react";
import { DiffControl } from "./DiffControl";
import {
  LISTING,
  PAIRS,
  compactStatFor,
  discountPercent,
  formatUsd,
  PRICE,
  type PairId,
} from "./data";
import {
  ACCENT_FILL,
  ACCENT_SOFT_HEX,
  ACCENT_TEXT,
  CAPTION,
  EYEBROW,
  FOCUS_RING,
  MUTED_TEXT,
  ON_ACCENT_TEXT,
  PROSE_500,
} from "./tokens";

function unsplash(photoId: string, width: number): string {
  return `https://images.unsplash.com/photo-${photoId}?auto=format&fit=crop&w=${width}&q=80`;
}

export function Hero({ pair, onChange }: { pair: PairId; onChange: (next: PairId) => void }) {
  const diffLabelId = useId();
  const stat = compactStatFor(pair);
  const discount = discountPercent();

  return (
    <section id="top" className="pb-20 pt-14 sm:pt-20 lg:pb-24 lg:pt-24">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Asymmetric left column -- headline + sub + single CTA */}
          <div className="flex min-w-0 flex-col gap-6 lg:col-span-7">
            <p className={`${EYEBROW} ${ACCENT_TEXT}`}>repick &middot; verified resale</p>
            <h1
              className="text-[clamp(2.25rem,1.3rem+4vw,4.25rem)] font-extrabold leading-[1.02] tracking-[-0.02em] text-[#15140F] [font-family:var(--font-display-grotesk)]"
            >
              AI doesn&apos;t just grade the item. It diffs the claim against the truth.
            </h1>
            <p className={`${PROSE_500} text-[17px] font-normal leading-[1.6] ${MUTED_TEXT}`}>
              Every repick listing gets compared — seller&apos;s claim, AI-verified condition, and
              90 days of real market sales, side by side. Switch the comparison below and every
              number on this page recomputes.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#diff"
                className={`inline-flex items-center gap-2 rounded-full ${ACCENT_FILL} ${ON_ACCENT_TEXT} px-6 py-3.5 text-[15px] font-semibold transition-transform hover:-translate-y-0.5 motion-reduce:hover:translate-y-0 ${FOCUS_RING}`}
              >
                See the full diff ledger
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <p className="text-[13px] tabular-nums text-[#55524C]">
                Nothing below is pre-written — it&apos;s computed from the toggle.
              </p>
            </div>
          </div>

          {/* Right column -- fully-tagged listing card + the manipulation control, inside the
              hero component itself so proof is in the first fold, not a scroll away. */}
          <div className="min-w-0 lg:col-span-5">
            <div className="rounded-[28px] border bg-white p-5 shadow-sm sm:p-6" style={{ borderColor: "#E4DFD4" }}>
              <div className="flex items-center justify-between gap-3">
                <p className={`${CAPTION} ${MUTED_TEXT}`}>Listing under review</p>
                <span
                  className={`inline-flex items-center gap-1 rounded-full ${ACCENT_FILL} ${ON_ACCENT_TEXT} px-2.5 py-1 text-[11px] font-semibold tabular-nums`}
                >
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  {LISTING.matchPercent}% match
                </span>
              </div>

              {/* Fixed aspect-ratio + reserved background so layout never shifts on load delay,
                  and badges live in their own row below -- never an overlay on the photo. */}
              <div
                className="relative mt-4 aspect-[4/3] w-full overflow-hidden rounded-2xl"
                style={{ backgroundColor: "#F2EFE8" }}
              >
                <Image
                  src={unsplash(LISTING.photoId, 640)}
                  alt={LISTING.imageAlt}
                  fill
                  sizes="(min-width: 1024px) 420px, 90vw"
                  className="object-cover"
                />
              </div>

              <div className="mt-4">
                <p className="text-[16px] font-extrabold tracking-[-0.02em] text-[#15140F]">
                  {LISTING.name}
                </p>
                <p className={`text-[13px] font-normal ${MUTED_TEXT}`}>{LISTING.reference}</p>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold text-[#15140F]" style={{ borderColor: "#E4DFD4" }}>
                  <BadgeCheck className={`h-3 w-3 ${ACCENT_TEXT}`} aria-hidden="true" />
                  Grade B+ &middot; Very Good
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold text-[#15140F]" style={{ borderColor: "#E4DFD4" }}>
                  <ShieldCheck className={`h-3 w-3 ${ACCENT_TEXT}`} aria-hidden="true" />
                  Verified seller
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold tabular-nums text-[#15140F]" style={{ borderColor: "#E4DFD4" }}>
                  {formatUsd(LISTING.retailPrice)} new &rarr; {formatUsd(PRICE.ai)} now (&minus;{discount}%)
                </span>
              </div>

              <div className="mt-5 border-t pt-4" style={{ borderColor: "#E4DFD4" }}>
                <p id={diffLabelId} className={`${CAPTION} ${MUTED_TEXT}`}>
                  Compare
                </p>
                <div className="mt-2">
                  <DiffControl value={pair} onChange={onChange} labelledBy={diffLabelId} size="sm" />
                </div>
                <div
                  aria-live="polite"
                  className="mt-3 flex items-baseline gap-2 rounded-2xl px-3 py-2.5"
                  style={{ backgroundColor: ACCENT_SOFT_HEX }}
                >
                  <p className="text-[22px] font-extrabold tabular-nums tracking-[-0.02em] text-[#15140F]">
                    {stat.value}
                  </p>
                  <p className="text-[12px] font-normal leading-[1.4] text-[#15140F]">
                    {stat.caption} — {PAIRS[pair].label.toLowerCase()}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
