"use client";

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { LISTINGS, discountPct } from "./data";

const spotlight = LISTINGS[0];

export default function Hero() {
  const reduceMotion = useReducedMotion();

  // Opacity is never part of the animated state: the SSR markup must already
  // be fully visible for no-JS and pre-hydration viewers, so only position
  // shifts, gated on the visitor's reduced-motion preference.
  const fadeUp = {
    initial: reduceMotion ? { y: 0 } : { y: 18 },
    animate: { y: 0 },
  };

  return (
    <section className="relative overflow-hidden bg-white px-5 pb-20 pt-16 sm:px-8 sm:pb-24 sm:pt-20 lg:px-12 lg:pb-28 lg:pt-24">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-7">
          <motion.p
            initial={fadeUp.initial}
            animate={fadeUp.animate}
            transition={{ duration: 0.5 }}
            className="font-sans text-xs font-bold uppercase tracking-[0.28em] text-indigo-600"
          >
            Repick · resale sneakers
          </motion.p>

          <motion.h1
            initial={fadeUp.initial}
            animate={fadeUp.animate}
            transition={{ duration: 0.55, delay: reduceMotion ? 0 : 0.05 }}
            className="mt-5 font-extrabold tracking-[-0.02em] text-zinc-950"
            style={{
              fontFamily: "var(--font-display-wide)",
              fontSize: "clamp(2.75rem, 3.3rem + 3vw, 6.5rem)",
              lineHeight: 0.98,
            }}
          >
            Nothing ships until it survives your rules.
          </motion.h1>

          <motion.p
            initial={fadeUp.initial}
            animate={fadeUp.animate}
            transition={{ duration: 0.5, delay: reduceMotion ? 0 : 0.1 }}
            className="mt-6 max-w-[492px] font-sans text-base font-normal text-zinc-600"
            style={{ lineHeight: 1.6 }}
          >
            Name the dealbreakers that matter to you and watch a pool of real
            listings shrink in front of you. Whatever is left when you stop
            toggling is what we ship.
          </motion.p>

          <motion.div
            initial={fadeUp.initial}
            animate={fadeUp.animate}
            transition={{ duration: 0.5, delay: reduceMotion ? 0 : 0.15 }}
            className="mt-9"
          >
            <a
              href="#dealbreakers"
              className="inline-flex items-center gap-2 rounded-full bg-indigo-700 px-7 py-3.5 font-sans text-sm font-bold text-white transition-colors hover:bg-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700"
            >
              Shop the survivors
              <span aria-hidden="true">&rarr;</span>
            </a>
          </motion.div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-zinc-100">
            <Image
              src={spotlight.image}
              alt={`${spotlight.name}, ${spotlight.conditionGrade} condition`}
              fill
              sizes="(max-width: 1024px) 90vw, 36vw"
              className="object-cover"
            />
          </div>

          {/* All four proof badges live in one wrapping flex row, inside Hero. */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1.5 font-sans text-xs font-bold text-indigo-700 tabular-nums">
              {spotlight.matchPct}% match
            </span>
            <span className="inline-flex items-center rounded-full bg-zinc-100 px-3 py-1.5 font-sans text-xs font-bold text-zinc-800">
              Grade {spotlight.conditionGrade}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1.5 font-sans text-xs font-bold text-zinc-800">
              <svg viewBox="0 0 20 20" className="h-3 w-3 fill-indigo-600" aria-hidden="true">
                <path d="M10 1.2 17.5 4v5.4c0 5-3.2 8.3-7.5 9.4-4.3-1.1-7.5-4.4-7.5-9.4V4L10 1.2Zm-1 11.4 5-5-1.4-1.4-3.6 3.6-1.6-1.6L6 9.6l3 3Z" />
              </svg>
              Verified
            </span>
            <span className="inline-flex items-center rounded-full bg-zinc-900 px-3 py-1.5 font-sans text-xs font-bold text-white tabular-nums">
              &minus;{discountPct(spotlight)}%
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
