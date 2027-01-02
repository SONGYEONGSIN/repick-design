"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Quote } from "lucide-react";
import { useMounted } from "./useMounted";
import { MUTED_TEXT, STAT_LABEL } from "./theme";

const QUOTES = [
  {
    name: "Mireille A.",
    role: "Bought a verified watch",
    quote:
      "I scrubbed back to when it first listed, watched the confidence range tighten as more sales came in, and only then felt sure $2,700 was the real number.",
  },
  {
    name: "Desmond K.",
    role: "Sold a camera body",
    quote:
      "repick showed buyers the same history I could see \u2014 no one argued the price because the comparable sales were sitting right there.",
  },
  {
    name: "Priya N.",
    role: "Bought a leather tote",
    quote:
      "The verdict changed from \u201cnot enough data\u201d to \u201cfair price\u201d while I watched. That\u2019s a more honest pitch than a flat asking price.",
  },
];

export function SocialProof() {
  const mounted = useMounted();
  const reduceMotion = useReducedMotion();
  const shouldAnimate = mounted && !reduceMotion;

  return (
    <section id="social-proof" className="border-t border-white/10 px-4 py-24 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <p className={`${STAT_LABEL} ${MUTED_TEXT}`}>Trusted by people who checked the math</p>
        <h2
          className="mt-2 text-[clamp(1.75rem,2.6vw+1rem,2.75rem)] font-extrabold tracking-[-0.02em] text-white"
          style={{ fontFamily: "var(--font-display-mono)" }}
        >
          They didn&apos;t take our word for it
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {QUOTES.map((item, idx) => (
            <motion.figure
              key={item.name}
              initial={shouldAnimate ? { opacity: 0, y: 12 } : false}
              whileInView={shouldAnimate ? { opacity: 1, y: 0 } : undefined}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.4, delay: idx * 0.08, ease: "easeOut" }}
              className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-5"
            >
              <Quote size={18} aria-hidden="true" className="text-rose-300" />
              <blockquote className="text-sm font-normal leading-[1.6] text-zinc-300">{item.quote}</blockquote>
              <figcaption className="mt-auto text-xs font-semibold text-white">
                {item.name} <span className={`font-normal ${MUTED_TEXT}`}>{"\u2014"} {item.role}</span>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
