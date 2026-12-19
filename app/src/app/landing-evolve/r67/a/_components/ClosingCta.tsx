"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ParallaxDots } from "./ParallaxDots";
import { formatPrice } from "../data";

interface ClosingCtaProps {
  count: number;
  range: [number, number];
  mid: number;
}

/**
 * The closing section reads its heading AND its button label from the same `count`/`mid` the hero
 * slider produced — lifted once in page.tsx and passed down, never recomputed here. If the band
 * ever has zero matches, both the heading and the button fall back to language that still makes
 * sense rather than printing "0" as if it were a conversion number.
 */
export function ClosingCta({ count, range, mid }: ClosingCtaProps) {
  const reduceMotion = useReducedMotion();
  const hasMatches = count > 0;

  return (
    <section id="closing" className="relative overflow-hidden bg-[#0B0B0F] px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
      <ParallaxDots />
      <div className="relative mx-auto max-w-3xl text-left">
        <motion.h2
          initial={reduceMotion ? false : { y: 16 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          style={{ fontFamily: "var(--font-display-wide)" }}
          className="text-[clamp(1.9rem,7vw,2.5rem)] font-extrabold leading-[1.1] tracking-[-0.02em] text-white lg:text-[clamp(2.5rem,4vw,3.5rem)]"
        >
          {hasMatches
            ? `${count} piece${count === 1 ? "" : "s"} are sitting between ${formatPrice(
                range[0],
              )} and ${formatPrice(range[1])} right now.`
            : "Nothing sits in that exact band yet — the pool is small on purpose."}
        </motion.h2>

        <motion.p
          initial={reduceMotion ? false : { y: 16 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5, delay: 0.06 }}
          className="mt-4 max-w-[493px] text-[16px] font-normal leading-[1.6] text-[#A1A1AA]"
        >
          {hasMatches
            ? `Around ${formatPrice(
                mid,
              )} is the middle of that band. Open the list and the same grading, verification, and discount signals you saw above come with every listing.`
            : "Scroll up and widen either handle by a hundred dollars — the rail refills from the same fixed pool, nothing hidden behind it."}
        </motion.p>

        <motion.div
          initial={reduceMotion ? false : { y: 16 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5, delay: 0.12 }}
          className="mt-7"
        >
          <a
            href="#top"
            className="inline-flex items-center rounded-full bg-[#E11D48] px-6 py-3 text-[14px] font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FDA4AF]"
          >
            {hasMatches ? `Open the ${count} matches` : "Go back to the band"}
          </a>
        </motion.div>
      </div>
    </section>
  );
}
