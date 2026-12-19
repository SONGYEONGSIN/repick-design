"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { Product } from "../data";
import { discountPercent } from "../lib/compare";
import { eyebrow, focusRing } from "../lib/ui";

interface ClosingCtaProps {
  selectedCount: number;
  bestPick: Product | null;
}

export default function ClosingCta({ selectedCount, bestPick }: ClosingCtaProps) {
  const prefersReducedMotion = useReducedMotion();

  let heading: string;
  let body: string;
  let ctaLabel: string;

  if (selectedCount === 0 || !bestPick) {
    heading = "Nothing's in the tray yet — the row is ready the moment something is.";
    body = "Scroll back up, toggle two or three pieces you're genuinely torn on, and this section will name whichever one actually comes out ahead.";
    ctaLabel = "Go build a tray";
  } else if (selectedCount === 1) {
    heading = `${bestPick.name} is sitting in the tray by itself.`;
    body = "A column of one proves nothing. Add a second piece above and this section will tell you which of the two actually wins.";
    ctaLabel = "Add a second piece";
  } else {
    const drop = discountPercent(bestPick);
    heading = `Across ${selectedCount} pieces in your tray, the ${bestPick.name.toLowerCase()} comes out ahead.`;
    body = `${bestPick.matchPercent}% match, grade ${bestPick.conditionGrade}, ${drop}% off its retail price — from ${bestPick.sellerName}, rated ${bestPick.sellerRating.toFixed(1)} across ${bestPick.sellerReviews} reviews.`;
    ctaLabel = `Put a hold on the ${bestPick.name.toLowerCase()}`;
  }

  return (
    <section aria-labelledby="closing-heading" className="border-t border-zinc-200 bg-white">
      <div className="mx-auto max-w-[1180px] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="max-w-[40rem]">
          <p className={[eyebrow, "text-amber-700"].join(" ")}>Where this lands</p>
          <h2 id="closing-heading" className="mt-3 font-extrabold text-2xl leading-tight text-zinc-900 lg:text-3xl">
            {heading}
          </h2>
          <p className="mt-4 max-w-[33rem] font-normal text-base leading-[1.6] text-zinc-600">
            {body}
          </p>
          <motion.a
            href="#tray-grid"
            whileHover={prefersReducedMotion ? undefined : { scale: 1.015 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            className={[
              "mt-7 inline-flex items-center gap-2 rounded-sm bg-amber-600 px-5 py-3 font-semibold text-sm text-zinc-900",
              focusRing,
            ].join(" ")}
          >
            {ctaLabel}
            <ArrowRight aria-hidden className="h-4 w-4" strokeWidth={2.25} />
          </motion.a>
        </div>
      </div>
    </section>
  );
}
