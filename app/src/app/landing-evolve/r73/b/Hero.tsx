"use client";

import { ArrowRight, Gauge, ShieldCheck, Sparkles, TrendingDown } from "lucide-react";
import { useReducedMotion, motion } from "framer-motion";
import IconFrame from "./IconFrame";
import { LISTING_A, LISTING_B, discountPercent } from "./data";

const HERO_CARDS = [
  { listing: LISTING_A, icon: "Camera" as const, tone: "#17111F" },
  { listing: LISTING_B, icon: "Camera" as const, tone: "#120F1A" },
];

function ProofCard({
  listing,
  icon,
  tone,
}: {
  listing: typeof LISTING_A;
  icon: "Camera";
  tone: string;
}) {
  const discount = discountPercent(listing);
  return (
    <li className="flex gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
      <div className="h-14 w-14 shrink-0">
        <IconFrame icon={icon} tone={tone} label={`${listing.name} thumbnail`} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-white">{listing.name}</p>
        <p className="tabular-nums text-xs text-zinc-400">
          <span className="line-through">${listing.originalPrice.toLocaleString("en-US")}</span>{" "}
          <span className="font-semibold text-white">${listing.resalePrice.toLocaleString("en-US")}</span>
        </p>
        <ul className="mt-1.5 flex flex-wrap gap-1.5" aria-label={`Proof signals for ${listing.name}`}>
          <li className="inline-flex items-center gap-1 rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/10 px-2 py-0.5 text-[10px] font-semibold tracking-[0.12em] text-[#A78BFA]">
            <TrendingDown aria-hidden className="h-3 w-3" />
            <span className="tabular-nums">{discount}% off</span>
          </li>
          <li className="inline-flex items-center gap-1 rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/10 px-2 py-0.5 text-[10px] font-semibold tracking-[0.12em] text-[#A78BFA]">
            <Sparkles aria-hidden className="h-3 w-3" />
            <span className="tabular-nums">{listing.matchScore}% match</span>
          </li>
          <li className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-0.5 text-[10px] font-semibold tracking-[0.12em] text-zinc-300">
            <Gauge aria-hidden className="h-3 w-3" />
            {listing.conditionGrade}
          </li>
          <li className="inline-flex items-center gap-1 rounded-full bg-[#7C3AED] px-2 py-0.5 text-[10px] font-semibold tracking-[0.12em] text-white">
            <ShieldCheck aria-hidden className="h-3 w-3" />
            Verified
          </li>
        </ul>
      </div>
    </li>
  );
}

export default function Hero() {
  const reduceMotion = useReducedMotion();
  const initial = reduceMotion ? undefined : { opacity: 0, y: 14 };
  const animate = reduceMotion ? undefined : { opacity: 1, y: 0 };

  return (
    <section className="mx-auto max-w-7xl px-4 pt-6 pb-10 sm:px-6 lg:px-8 lg:pt-14 lg:pb-20">
      <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-10">
        <motion.div
          initial={initial}
          animate={animate}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="min-w-0 lg:col-span-7"
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#A78BFA]">
            AI-graded resale
          </p>
          <h1 className="mt-3 text-[clamp(1.875rem,1.6rem+1.4vw,2.25rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-white lg:mt-5 lg:text-[clamp(3.25rem,1.1rem+3.6vw,5.25rem)] lg:leading-[1.02]">
            Every listing comes with its receipts.
          </h1>
          <p className="mt-3 max-w-[560px] text-base leading-[1.6] text-zinc-400 lg:mt-5 lg:text-[18px]">
            repick runs condition grading, seller verification, and AI match-scoring on every
            secondhand listing before it ever reaches your feed.
          </p>
          <a
            href="#value-compare"
            className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#7C3AED] px-5 py-2.5 text-sm font-semibold text-white outline-[#A78BFA] outline-offset-2 transition-colors hover:bg-[#6D28D9] focus-visible:outline-2 lg:mt-8"
          >
            See the proof behind the price
            <ArrowRight aria-hidden className="h-4 w-4" />
          </a>
        </motion.div>

        <motion.div
          initial={initial}
          animate={animate}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="min-w-0 lg:col-span-5"
        >
          <ul className="grid grid-cols-1 gap-3 lg:gap-4" aria-label="Sample graded listings">
            {HERO_CARDS.map(({ listing, icon, tone }) => (
              <ProofCard key={listing.id} listing={listing} icon={icon} tone={tone} />
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}
