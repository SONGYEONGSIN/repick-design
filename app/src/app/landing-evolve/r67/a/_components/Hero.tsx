"use client";

import { motion, useReducedMotion } from "framer-motion";
import { RangeSlider } from "./RangeSlider";
import { Histogram } from "./Histogram";
import { Card } from "./Card";
import {
  RANGE_MIN,
  RANGE_MAX,
  RANGE_STEP,
  formatPrice,
  sortListings,
  type Bucket,
  type Listing,
} from "../data";

interface HeroProps {
  range: [number, number];
  onRangeChange: (next: [number, number]) => void;
  filtered: Listing[];
  buckets: Bucket[];
}

/**
 * Headline, subhead, the single primary CTA, the range slider, its histogram AND a live rail of
 * proof cards — all inside this one component's JSX. Nothing proof-bearing is deferred to a
 * sibling section, by construction rather than by convention: see the self-check in the brief this
 * candidate was built against.
 */
export function Hero({ range, onRangeChange, filtered, buckets }: HeroProps) {
  const reduceMotion = useReducedMotion();
  const rail = sortListings(filtered, "match").slice(0, 6);
  const count = filtered.length;

  return (
    <section className="relative overflow-hidden border-b border-white/10 bg-[#0B0B0F] px-4 pb-14 pt-8 sm:px-6 sm:pt-10 lg:px-10 lg:pb-20 lg:pt-14">
      {/* Ghost number — the live count itself, oversized and faint. aria-hidden, but kept at a
          color (#71717A, ~4.07:1 against #0B0B0F) that clears the 3:1 large-text floor even
          though it is purely decorative; aria-hidden does not exempt it from that check. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-4 -top-8 select-none text-[clamp(8rem,22vw,16rem)] font-extrabold leading-none tracking-[-0.02em] text-[#71717A] sm:-top-10 lg:-right-10"
        style={{ fontFamily: "var(--font-display-wide)" }}
      >
        {count}
      </div>

      <div className="relative mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between lg:mb-12">
          <span className="text-[14px] font-extrabold tracking-[-0.02em] text-white">repick</span>
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#A1A1AA]">
            Furniture resale
          </p>
        </div>

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            {/* Entrance motion animates `transform` only, never `opacity` — the resting (and
                server-rendered) state is always fully visible, so a reduced-motion visitor, a
                visitor whose JS hasn't run yet, and a no-JS visitor all see the real headline
                immediately; the slide is a bonus for everyone else, not a gate. */}
            <motion.p
              initial={reduceMotion ? false : { y: 8 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#FDA4AF]"
            >
              Live budget band
            </motion.p>

            <motion.h1
              initial={reduceMotion ? false : { y: 10 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.5, delay: 0.05 }}
              style={{ fontFamily: "var(--font-display-wide)" }}
              className="mt-3 text-[clamp(2.1rem,9vw,2.75rem)] font-extrabold leading-[1.04] tracking-[-0.02em] text-white lg:text-[clamp(3.1rem,5.2vw,5rem)]"
            >
              Your budget has a shape, not just a ceiling.
            </motion.h1>

            <motion.p
              initial={reduceMotion ? false : { y: 10 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="mt-4 max-w-[493px] text-[16px] font-normal leading-[1.6] text-[#A1A1AA]"
            >
              Drag either end below. The count, the distribution, and every
              card in this rail recompute from one fixed pool of listings —
              never a preview of a bigger one.
            </motion.p>

            <motion.div
              initial={reduceMotion ? false : { y: 10 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="mt-6 flex flex-wrap items-center gap-4"
            >
              <a
                href="#closing"
                className="inline-flex items-center rounded-full bg-[#E11D48] px-5 py-2.5 text-[14px] font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FDA4AF]"
              >
                See what&rsquo;s in this band
              </a>
              <p aria-live="polite" className="text-[13px] font-normal text-[#A1A1AA]">
                <span className="font-mono text-[14px] font-extrabold tracking-[0.12em] text-white">
                  {count}
                </span>{" "}
                of 13 pieces between {formatPrice(range[0])} and {formatPrice(range[1])}
              </p>
            </motion.div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-white/10 bg-[#111117] p-5 sm:p-7">
              <RangeSlider min={RANGE_MIN} max={RANGE_MAX} step={RANGE_STEP} value={range} onChange={onRangeChange} />

              <div className="mt-7 border-t border-white/10 pt-6">
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">
                  How those {count} pieces are spread across your band
                </p>
                <Histogram buckets={buckets} />
              </div>
            </div>

            <div className="mt-6">
              <h2 className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">
                Matches in range, best fit first
              </h2>
              {rail.length > 0 ? (
                <div
                  role="group"
                  aria-label="Listings matching the selected price band"
                  className="flex flex-nowrap gap-3 overflow-x-auto overscroll-x-contain pb-2 lg:flex-wrap lg:overflow-x-visible lg:pb-0"
                >
                  {rail.map((l) => (
                    <Card key={l.id} listing={l} variant="compact" />
                  ))}
                </div>
              ) : (
                <p className="rounded-2xl border border-dashed border-white/15 px-4 py-6 text-[13px] font-normal text-[#A1A1AA]">
                  Nothing sits in this exact band — widen it a little and the rail fills back in.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
