"use client";

import { motion, useReducedMotion } from "framer-motion";

const quotes = [
  {
    text: "Seller rating and box-included weren't up for debate for me. I kept both on and still landed a pair in my size.",
    name: "Mina R.",
    detail: "Verified buyer",
  },
  {
    text: "I switched on scratch-free and fast-ship first. Everything else felt negotiable once those two cleared the list.",
    name: "Devon K.",
    detail: "Repeat buyer",
  },
  {
    text: "The near-miss panel talked me out of being too strict. One rule alone was costing me three good pairs.",
    name: "Priya S.",
    detail: "First order",
  },
];

export default function SocialProof() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="bg-white px-5 py-24 sm:px-8 sm:py-28 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <p className="font-sans text-xs font-bold uppercase tracking-[0.28em] text-indigo-600">
          Buyer log
        </p>
        <h2
          className="mt-4 max-w-xl font-extrabold tracking-[-0.02em] text-zinc-950"
          style={{ fontFamily: "var(--font-display-wide)", fontSize: "clamp(1.9rem, 1.5rem + 2vw, 3rem)" }}
        >
          Six rules, never the same combination twice.
        </h2>
        <p className="mt-4 max-w-[492px] font-sans text-base font-normal text-zinc-600" style={{ lineHeight: 1.6 }}>
          No two shoppers land on the same four toggles. 1,842 pairs cleared
          these same six rules last month &mdash; here&rsquo;s what stuck
          for three of the people behind that number.
        </p>

        <ul className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {quotes.map((quote, index) => (
            <motion.li
              key={quote.name}
              initial={reduceMotion ? { y: 0 } : { y: 16 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.45, delay: reduceMotion ? 0 : index * 0.08 }}
              className="min-w-0 rounded-2xl border border-zinc-200 bg-zinc-50 p-6"
            >
              <blockquote className="font-sans text-sm font-normal text-zinc-800" style={{ lineHeight: 1.6 }}>
                &ldquo;{quote.text}&rdquo;
              </blockquote>
              <cite className="mt-4 block font-sans text-xs font-bold not-italic uppercase tracking-[0.16em] text-zinc-500">
                {quote.name} &middot; {quote.detail}
              </cite>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
