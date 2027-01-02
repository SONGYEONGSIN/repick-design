"use client";

// Testimonials and a stat row, revealed on scroll. The reveal is a `whileInView` fade/rise with
// `viewport={{ once: true }}` -- it plays once as the section enters, not every time it crosses
// the viewport edge -- and `useReducedMotion` collapses it to an instant, fully-visible mount so
// no one is left looking at a section stuck at opacity 0.

import { motion, useReducedMotion } from "framer-motion";
import { BORDER_CLASS, MUTED_TEXT, SURFACE_CLASS } from "./tokens";

const QUOTES = [
  {
    name: "Priya N.",
    role: "Bought a Datejust 36mm",
    quote: "I put Seller Trust first and the watch I ended up with wasn't the cheapest one -- it was the one with 22 dispute-free trades. That's exactly the trade I wanted to make.",
  },
  {
    name: "Marcus T.",
    role: "Bought a mesh task chair",
    quote: "Dragging Shipping Speed to the top moved a listing with a slightly lower grade ahead of a mint one that was two weeks out. I could see why, right there in the score bars.",
  },
  {
    name: "Elena K.",
    role: "Bought a pair of sneakers",
    quote: "Most marketplaces sort by \"relevance\" and don't say what that means. This one tells me the exact weights before I even check out.",
  },
];

const STATS = [
  { value: "41,200+", label: "Listings re-ranked with a custom priority order last quarter" },
  { value: "4 of 4", label: "Criteria weighted every time -- none silently zeroed out" },
  { value: "0", label: "Hidden relevance signals outside the four you ordered" },
];

export function SocialProof() {
  const reduceMotion = useReducedMotion();
  const hidden = reduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 };
  const shown = { opacity: 1, y: 0 };

  return (
    <section aria-labelledby="proof-heading" className="px-4 py-24 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-[1320px]">
        <p aria-hidden="true" className={`mb-3 text-[12px] font-semibold tracking-[0.12em] ${MUTED_TEXT}`}>04 / from the catalog</p>
        <h2 id="proof-heading" className="mb-10 max-w-[640px] text-[clamp(1.7rem,4.5vw,2.4rem)] font-extrabold leading-[1.1] tracking-[-0.02em] text-white">
          People who reordered differently, bought differently
        </h2>

        <div className="mb-12 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {QUOTES.map((q, i) => (
            <motion.figure
              key={q.name}
              initial={hidden}
              whileInView={shown}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: reduceMotion ? 0 : 0.5, delay: reduceMotion ? 0 : i * 0.08, ease: "easeOut" }}
              className={`${SURFACE_CLASS} ${BORDER_CLASS} flex flex-col gap-3 rounded-2xl border p-6`}
            >
              <blockquote className={`text-[14px] leading-[1.6] ${MUTED_TEXT}`}>&ldquo;{q.quote}&rdquo;</blockquote>
              <figcaption className="text-[13px] font-semibold text-white">
                {q.name} <span className={`font-normal ${MUTED_TEXT}`}>&middot; {q.role}</span>
              </figcaption>
            </motion.figure>
          ))}
        </div>

        <motion.dl
          initial={hidden}
          whileInView={shown}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: reduceMotion ? 0 : 0.5, ease: "easeOut" }}
          className="grid grid-cols-1 gap-4 sm:grid-cols-3"
        >
          {STATS.map((s) => (
            <div key={s.label} className={`${BORDER_CLASS} flex flex-col gap-1 rounded-2xl border px-6 py-6`}>
              <dt className={`order-2 text-[13px] leading-snug ${MUTED_TEXT}`}>{s.label}</dt>
              <dd className="order-1 text-[28px] font-extrabold tabular-nums text-white">{s.value}</dd>
            </div>
          ))}
        </motion.dl>
      </div>
    </section>
  );
}
