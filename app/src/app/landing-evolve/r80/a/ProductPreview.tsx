"use client";

import { useId, useState } from "react";
import { BadgeCheck, ChevronDown, ShieldCheck, Sparkles } from "lucide-react";
import { CameraArt } from "./CameraArt";
import { PLATFORM_FEE_PERCENT, listing, type PadEstimate } from "./data";

export function ProductPreview({ estimate }: { estimate: PadEstimate }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <section id="preview" className="border-t border-white/10 bg-[#0B0B0F] py-24">
      <div className="mx-auto max-w-[1180px] px-6 md:px-10">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A3E635]">
          The listing
        </p>
        <h2 className="mt-3 max-w-[640px] text-[clamp(1.75rem,1.4rem+1.6vw,2.5rem)] font-extrabold tracking-[-0.02em] text-white">
          One real camera, priced by where you left the puck
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-8 rounded-[32px] border border-white/10 bg-[#121216] p-6 sm:p-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-[#1B1B20]">
              <CameraArt className="h-full w-full p-10" />
            </div>
            <span className="sr-only">{listing.imageAlt}</span>
          </div>

          <div className="flex flex-col gap-5 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[20px] font-extrabold tracking-[-0.02em] text-white">
                  {listing.name}
                </p>
                <p className="text-[13px] text-white/60">
                  {listing.brand} · {listing.category}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#A3E635] px-2.5 py-1 text-[11px] font-semibold tabular-nums text-[#0B0B0F]">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                {listing.matchPercent}% match
              </span>
            </div>

            <p className="max-w-[420px] text-[14px] leading-[1.6] text-white/60">
              <span className="font-semibold text-white">AI condition note:</span>{" "}
              {listing.aiTag}.
            </p>

            <div className="flex flex-wrap gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] font-semibold text-white/80">
                <BadgeCheck className="h-3 w-3 text-[#A3E635]" aria-hidden="true" />
                Grade {listing.conditionGrade} · {listing.conditionLabel}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] font-semibold text-white/80">
                <ShieldCheck className="h-3 w-3 text-[#A3E635]" aria-hidden="true" />
                Verified seller
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] font-semibold tabular-nums text-white/80">
                ${listing.originalRetail} new →{" "}
                <span className="text-[#A3E635]">${estimate.listingPrice} now</span>
              </span>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-5">
              <div>
                <p className="text-[22px] font-extrabold tabular-nums tracking-[-0.02em] text-white">
                  ${estimate.listingPrice}
                </p>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/60">
                  asking price
                </p>
              </div>
              <div>
                <p className="text-[22px] font-extrabold tabular-nums tracking-[-0.02em] text-white">
                  {estimate.daysToSell}d
                </p>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/60">
                  to sell
                </p>
              </div>
              <div>
                <p className="text-[22px] font-extrabold tabular-nums tracking-[-0.02em] text-[#A3E635]">
                  ${estimate.netPayout}
                </p>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/60">
                  net payout
                </p>
              </div>
            </div>

            <div>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 py-2 text-[13px] font-semibold text-white/70 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A3E635]"
              >
                How we calculated this
                <ChevronDown
                  aria-hidden="true"
                  className={`h-4 w-4 transition-transform duration-200 motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
                />
              </button>
              {open ? (
                <dl
                  id={panelId}
                  className="mt-3 grid max-w-[480px] grid-cols-2 gap-x-6 gap-y-2 rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-[13px]"
                >
                  <dt className="text-white/60">Full market price</dt>
                  <dd className="text-right tabular-nums text-white">
                    ${listing.marketPrice}
                  </dd>
                  <dt className="text-white/60">Discount applied</dt>
                  <dd className="text-right tabular-nums text-white">
                    −{estimate.discountPercent}%
                  </dd>
                  <dt className="text-white/60">Asking price now</dt>
                  <dd className="text-right tabular-nums text-white">
                    ${estimate.listingPrice}
                  </dd>
                  <dt className="text-white/60">Platform fee</dt>
                  <dd className="text-right tabular-nums text-white">
                    −{PLATFORM_FEE_PERCENT}%
                  </dd>
                  <dt className="text-white/60">Priority-placement fee</dt>
                  <dd className="text-right tabular-nums text-white">
                    −{estimate.rushFeePercent}%
                  </dd>
                  <dt className="font-semibold text-white/70">Net payout</dt>
                  <dd className="text-right font-semibold tabular-nums text-[#A3E635]">
                    ${estimate.netPayout}
                  </dd>
                </dl>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
