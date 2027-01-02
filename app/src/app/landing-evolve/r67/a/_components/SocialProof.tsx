"use client";

import { motion, useReducedMotion } from "framer-motion";

const QUOTES = [
  {
    quote:
      "I set the band at $800 to $1,000 expecting nothing in it. There were four pieces, and the Aeron was the one I actually needed.",
    name: "Dana R.",
    detail: "bought an office chair, 11 days",
  },
  {
    quote:
      "The bars showed the real cluster was under $600, not spread evenly the way I'd assumed. Kept me from overshooting my own number.",
    name: "Marcus T.",
    detail: "furnished a studio from empty",
  },
  {
    quote:
      "Grade A- meant exactly what it said when the credenza arrived. No surprises, which is rarer than it should be in this category.",
    name: "Priya K.",
    detail: "bought a credenza",
  },
];

/**
 * Three grounded, specific quotes rather than a generic trust/verification line — each names an
 * amount, a timeframe, or a concrete detail instead of asserting trust in the abstract. The
 * oversized quote-mark glyph is decorative and `aria-hidden`, but set in the same #71717A used for
 * the hero's ghost number (~4.07:1 against #0B0B0F) so it still clears the large-text contrast
 * floor at rest.
 */
export function SocialProof() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="border-b border-white/10 bg-[#0B0B0F] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#FDA4AF]">
          Recent bands, real outcomes
        </p>

        <div className="mt-8 grid gap-10 sm:grid-cols-3 sm:gap-6">
          {QUOTES.map((q, i) => (
            <motion.figure
              key={q.name}
              initial={reduceMotion ? false : { y: 16 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="relative"
            >
              <span
                aria-hidden="true"
                style={{ fontFamily: "var(--font-display-wide)" }}
                className="pointer-events-none select-none text-[3.5rem] font-extrabold leading-none text-[#71717A]"
              >
                &ldquo;
              </span>
              <blockquote className="mt-1 text-[15px] font-normal leading-[1.6] text-[#D4D4D8]">
                {q.quote}
              </blockquote>
              <figcaption className="mt-3 text-[12.5px] font-semibold tracking-[0.02em] text-white">
                {q.name}
                <span className="font-normal text-[#A1A1AA]"> — {q.detail}</span>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
