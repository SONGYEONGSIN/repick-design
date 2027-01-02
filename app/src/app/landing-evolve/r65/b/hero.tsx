"use client";

import Image from "next/image";
import { ArrowRight, BadgeCheck, ShieldCheck, Target, TrendingDown } from "lucide-react";
import { HeroDevice } from "./hero-device";
import type { TimelineResult } from "./lib/timeline";
import { HERO_PRODUCT } from "./lib/products";

interface HeroProps {
  urgency: number;
  insured: boolean;
  onUrgencyChange: (value: number) => void;
  onInsuredChange: (value: boolean) => void;
  timeline: TimelineResult;
}

export function Hero({ urgency, insured, onUrgencyChange, onInsuredChange, timeline }: HeroProps) {
  const discountPct = Math.round(
    ((HERO_PRODUCT.originalPrice - HERO_PRODUCT.discountedPrice) / HERO_PRODUCT.originalPrice) * 100
  );

  return (
    <section className="relative overflow-hidden bg-[#0b0b0f] px-4 pb-7 pt-6 sm:px-8 sm:pb-14 sm:pt-12 lg:px-14">
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-12 lg:gap-10">
        {/* Left: asymmetric headline column */}
        <div className="lg:col-span-7">
          <p
            className="text-[10px] font-semibold text-[#6690ff]"
            style={{ letterSpacing: "0.28em" }}
          >
            REPICK · RESALE, DATED BEFORE YOU PAY
          </p>

          <h1
            className="mt-2 text-zinc-50"
            style={{
              fontFamily: "var(--font-display-wide)",
              fontWeight: 800,
              letterSpacing: "-0.02em",
              lineHeight: 1.0,
              fontSize: "clamp(2rem, 0.95rem + 5vw, 4.25rem)",
            }}
          >
            Resale, scheduled to the hour.
          </h1>

          <p
            className="mt-2.5 font-normal leading-[1.6] text-zinc-400 sm:mt-4 sm:text-[16px]"
            style={{ maxWidth: "29rem", fontSize: "15px" }}
          >
            The dial recalculates every stage, the ETA, and the fee — live, before
            you pay.
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-3 sm:mt-6">
            <a
              href="#closing-cta"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#3366ff] px-5 py-2.5 text-sm font-semibold text-white focus-visible:[outline:2px_solid_#6690ff] focus-visible:[outline-offset:2px]"
            >
              Reserve this dispatch plan
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <span className="hidden text-xs font-normal text-zinc-400 sm:inline">
              No charge until the seller confirms.
            </span>
          </div>

          {/* Product + proof, inside the Hero component itself */}
          <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3 sm:mt-7 sm:max-w-md">
            <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-zinc-800 sm:h-20 sm:w-20">
              <Image
                src={`https://images.unsplash.com/photo-${HERO_PRODUCT.photoId}?auto=format&fit=crop&w=320&q=75`}
                alt={`${HERO_PRODUCT.name}, the item used in this live dispatch plan`}
                fill
                sizes="80px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold leading-tight text-zinc-100">
                {HERO_PRODUCT.name}
              </p>
              <div className="mt-1.5 grid grid-cols-2 gap-1">
                <span className="inline-flex items-center justify-center gap-1 rounded-full border border-white/10 px-1.5 py-[3px] text-[9px] font-normal leading-none tabular-nums text-zinc-300">
                  <Target className="h-2.5 w-2.5 shrink-0 text-[#6690ff]" aria-hidden="true" />
                  {HERO_PRODUCT.matchPercent}% match
                </span>
                <span className="inline-flex items-center justify-center gap-1 rounded-full border border-white/10 px-1.5 py-[3px] text-[9px] font-normal leading-none text-zinc-300">
                  <BadgeCheck className="h-2.5 w-2.5 shrink-0 text-zinc-400" aria-hidden="true" />
                  Grade {HERO_PRODUCT.grade}
                </span>
                <span className="inline-flex items-center justify-center gap-1 rounded-full border border-white/10 px-1.5 py-[3px] text-[9px] font-normal leading-none text-zinc-300">
                  <ShieldCheck className="h-2.5 w-2.5 shrink-0 text-[#6690ff]" aria-hidden="true" />
                  Verified
                </span>
                <span className="inline-flex items-center justify-center gap-1 rounded-full border border-white/10 px-1.5 py-[3px] text-[9px] font-normal leading-none tabular-nums text-zinc-300">
                  <TrendingDown className="h-2.5 w-2.5 shrink-0 text-zinc-400" aria-hidden="true" />
                  −{discountPct}%
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: the live device */}
        <div className="lg:col-span-5 lg:flex lg:items-end">
          <HeroDevice
            urgency={urgency}
            insured={insured}
            onUrgencyChange={onUrgencyChange}
            onInsuredChange={onInsuredChange}
            timeline={timeline}
          />
        </div>
      </div>
    </section>
  );
}
