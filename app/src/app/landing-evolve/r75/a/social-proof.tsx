"use client";

import { motion, useReducedMotion } from "framer-motion";
import { TOTAL_CAUGHT } from "./data";

const QUOTES = [
  {
    name: "Priya N.",
    sold: "sold a Canon AE-1 body",
    quote:
      "The grade matched the light leak I already knew about, before I'd scrolled past the photo.",
  },
  {
    name: "Marcus D.",
    sold: "sold a pair of Pegasus '89s",
    quote:
      "I was ready to argue about the outsole deduction. Then I looked at the heel again. Fair call.",
  },
  {
    name: "Elin T.",
    sold: "sold a waxed field jacket",
    quote: "Four line items, four things I could actually point to on the jacket. No guessing.",
  },
];

export function SocialProof() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="px-6 py-24 sm:px-10 lg:px-16 lg:py-32" aria-labelledby="proof-heading">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex items-baseline gap-3">
          <span aria-hidden className="font-[family-name:var(--font-mono)] text-xs tabular-nums text-[#A78BFA]">
            04
          </span>
          <p className="text-xs font-semibold tracking-[0.28em] text-[#A78BFA] uppercase">
            From the queue
          </p>
        </div>

        <h2
          id="proof-heading"
          className="mt-4 font-[family-name:var(--font-display-grotesk)] text-[clamp(1.25rem,2vw,1.5rem)] font-extrabold tracking-[-0.02em] text-white"
        >
          What landed
        </h2>

        <motion.blockquote
          initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: reduceMotion ? 0.01 : 0.45, ease: "easeOut" }}
          className="mt-5 max-w-[40rem] font-[family-name:var(--font-display-grotesk)] text-[clamp(1.5rem,3vw,2.25rem)] leading-[1.2] font-extrabold tracking-[-0.02em] text-white"
        >
          &ldquo;{QUOTES[0].quote}&rdquo;
        </motion.blockquote>
        <p className="mt-4 text-sm text-[#A1A1AA]">
          — {QUOTES[0].name}, {QUOTES[0].sold}
        </p>

        <p className="mt-10 max-w-[30rem] text-base leading-[1.6] text-[#D4D4D8]">
          <span className="tabular-nums text-xl font-extrabold text-white">${TOTAL_CAUGHT}</span>{" "}
          in deductions caught across the five reference teardowns above — before a single payout
          went out.
        </p>

        <motion.ul
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: reduceMotion ? 0 : 0.08 } } }}
          className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2"
        >
          {QUOTES.slice(1).map((q) => (
            <motion.li
              key={q.name}
              variants={{
                hidden: reduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 },
                show: { opacity: 1, y: 0 },
              }}
              transition={{ duration: reduceMotion ? 0.01 : 0.4, ease: "easeOut" }}
              className="min-w-0 rounded-[8px] border border-white/10 bg-[#16161C] p-5"
            >
              <p className="max-w-[26rem] text-sm leading-[1.6] text-[#D4D4D8]">
                &ldquo;{q.quote}&rdquo;
              </p>
              <p className="mt-3 text-xs tracking-[0.12em] text-[#A1A1AA] uppercase">
                {q.name} · {q.sold}
              </p>
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </section>
  );
}
