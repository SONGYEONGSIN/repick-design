"use client";

import { ArrowRight, BadgeCheck, ShieldCheck, Sparkles } from "lucide-react";
import { CameraArt } from "./CameraArt";
import { DragPad } from "./DragPad";
import { listing, type PadEstimate, type ZoneId } from "./data";

export function Hero({
  x,
  y,
  estimate,
  activeZone,
  onMove,
  onSettle,
}: {
  x: number;
  y: number;
  estimate: PadEstimate;
  activeZone: ZoneId | null;
  onMove: (x: number, y: number) => void;
  onSettle: (x: number, y: number) => void;
}) {
  return (
    <section id="top" className="relative bg-[#0B0B0F] pb-24 pt-16 md:pt-24">
      <div className="mx-auto max-w-[1180px] px-6 md:px-10">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-[12px] font-semibold uppercase tracking-[0.28em] text-[#A3E635]">
              Speed vs. discount
            </p>
            <h1 className="mt-5 max-w-[620px] text-[clamp(2.5rem,1.8rem+3.6vw,4.75rem)] font-extrabold leading-[0.98] tracking-[-0.02em] text-white">
              Drag to the price that matches your patience.
            </h1>
            <p className="mt-6 max-w-[556px] text-[18px] leading-[1.6] text-white/60">
              Move the puck anywhere on the pad and we recompute, live, what
              one verified Sony a7 III actually sells for at that trade-off —
              real days-to-sell, real net payout, no separate calculator.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#preview"
                className="inline-flex items-center gap-2 rounded-full bg-[#A3E635] px-6 py-3.5 text-[15px] font-semibold text-[#0B0B0F] transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                See the full listing
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
              <p className="text-[13px] tabular-nums text-white/60">
                Updates on every drag — nothing here is pre-written.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-[32px] border border-white/10 bg-[#121216] p-6 sm:p-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/60">
                Position the deal
              </p>
              <div className="mt-4">
                <DragPad
                  x={x}
                  y={y}
                  activeZone={activeZone}
                  onMove={onMove}
                  onSettle={onSettle}
                />
              </div>

              <div
                id="proof"
                aria-live="polite"
                className="mt-7 flex flex-col gap-4 rounded-3xl border border-white/10 bg-[#17171C] p-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/60">
                    Live estimate for this listing
                  </p>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#A3E635] px-2.5 py-1 text-[11px] font-semibold tabular-nums text-[#0B0B0F]">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    {listing.matchPercent}% match
                  </span>
                </div>

                <div className="flex gap-4">
                  <div
                    role="img"
                    aria-label={listing.imageAlt}
                    className="relative block aspect-square w-20 shrink-0 overflow-hidden rounded-2xl bg-[#1B1B20]"
                  >
                    <CameraArt className="h-full w-full p-2.5" />
                  </div>
                  <div className="flex min-w-0 flex-col gap-1">
                    <p className="truncate text-[15px] font-extrabold tracking-[-0.02em] text-white">
                      {listing.name}
                    </p>
                    <p className="text-[13px] text-white/60">{listing.brand}</p>
                    <p className="text-[15px] font-extrabold tabular-nums text-white">
                      ${estimate.listingPrice}
                      <span className="ml-1.5 text-[12px] font-semibold tabular-nums text-white/60 line-through">
                        ${listing.originalRetail}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2 py-1 text-[11px] font-semibold text-white/80">
                    <BadgeCheck className="h-3 w-3 text-[#A3E635]" aria-hidden="true" />
                    Grade {listing.conditionGrade} · {listing.conditionLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2 py-1 text-[11px] font-semibold text-white/80">
                    <ShieldCheck className="h-3 w-3 text-[#A3E635]" aria-hidden="true" />
                    Verified seller
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2 py-1 text-[11px] font-semibold tabular-nums text-white/80">
                    −{estimate.discountPercent}% off market
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
                  <div>
                    <p className="text-[26px] font-extrabold tabular-nums tracking-[-0.02em] text-white">
                      {estimate.daysToSell}
                    </p>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/60">
                      days to sell
                    </p>
                  </div>
                  <div>
                    <p className="text-[26px] font-extrabold tabular-nums tracking-[-0.02em] text-[#A3E635]">
                      ${estimate.netPayout}
                    </p>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/60">
                      net payout
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
