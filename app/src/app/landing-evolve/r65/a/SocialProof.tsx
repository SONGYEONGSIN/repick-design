"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useState } from "react";

type Audience = "buyers" | "sellers";

interface Quote {
  name: string;
  role: string;
  initials: string;
  text: string;
}

const QUOTES: Record<Audience, Quote[]> = {
  buyers: [
    {
      name: "Priya N.",
      role: "Bought a Fujifilm X-T4",
      initials: "PN",
      text: "I compared the X-T4 against two other APS-C bodies before buying. The grade and shutter-count numbers matched what showed up at my door.",
    },
    {
      name: "Marcus O.",
      role: "Bought a Leica Q2",
      initials: "MO",
      text: "Put the Q2 next to a cheaper full-frame option. The match score called the lens difference correctly — that's the part I didn't expect to be right.",
    },
    {
      name: "Dana K.",
      role: "Bought a Sony A6400",
      initials: "DK",
      text: "Went in planning to spend more. The comparison table made it obvious the A6400 covered what I needed without the extra cost.",
    },
  ],
  sellers: [
    {
      name: "Tomás R.",
      role: "Sold a Canon EOS R6",
      initials: "TR",
      text: "Buyers kept asking for shutter count and grade before messaging. Listing both up front cut my back-and-forth in half.",
    },
    {
      name: "Elena V.",
      role: "Sold a Sony A7 III",
      initials: "EV",
      text: "Verification took one afternoon. After that, offers came in closer to my asking price than on other marketplaces.",
    },
    {
      name: "Jun H.",
      role: "Sold a Fujifilm X100V",
      initials: "JH",
      text: "The grade I assigned matched what three separate buyers said on arrival. Fewer returns than I expected for a seven-year-old body.",
    },
  ],
};

const STATS = [
  { value: "12,400", label: "Listings graded" },
  { value: "98%", label: "Grade accuracy on arrival" },
  { value: "4.8 / 5", label: "Average buyer rating" },
];

/**
 * Section 4 — fixed social proof plus this page's fourth distinct interaction: a buyer/seller
 * filter that swaps which set of testimonials is visible. Not decorative — it lets a visitor
 * self-select the perspective that matches why they're on the page.
 */
export function SocialProof() {
  const [audience, setAudience] = useState<Audience>("buyers");
  const reduceMotion = useReducedMotion();

  return (
    <section className="bg-zinc-50 px-4 py-14 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.4 }}
            className="max-w-[28rem]"
          >
            <h2 className="text-[clamp(1.5rem,3.6vw,2.1rem)] font-bold leading-tight tracking-[-0.02em] text-zinc-900">
              People on both sides of the table
            </h2>
          </motion.div>

          <div
            role="group"
            aria-label="Show testimonials from"
            className="inline-flex w-fit rounded-full border border-zinc-200 bg-white p-1"
          >
            {(["buyers", "sellers"] as Audience[]).map((a) => (
              <button
                key={a}
                type="button"
                onClick={() => setAudience(a)}
                aria-pressed={audience === a}
                className={
                  "rounded-full px-4 py-1.5 text-[13px] font-medium capitalize transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B5B54] " +
                  (audience === a
                    ? "bg-teal-700 text-white"
                    : "text-zinc-600 hover:text-zinc-900")
                }
              >
                {a}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {QUOTES[audience].map((q, i) => (
            <motion.figure
              key={q.name}
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: reduceMotion ? 0 : i * 0.06 }}
              className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-5"
            >
              <blockquote className="text-[14px] font-normal leading-[1.6] text-zinc-700">
                &ldquo;{q.text}&rdquo;
              </blockquote>
              <figcaption className="mt-auto flex items-center gap-2.5 pt-1">
                <span
                  aria-hidden="true"
                  className="flex size-8 shrink-0 items-center justify-center rounded-full bg-teal-700 text-[11px] font-bold text-white"
                >
                  {q.initials}
                </span>
                <span>
                  <span className="block text-[13px] font-bold text-zinc-900">{q.name}</span>
                  <span className="block text-[12px] font-normal text-zinc-500">{q.role}</span>
                </span>
              </figcaption>
            </motion.figure>
          ))}
        </div>

        <dl className="mt-10 grid grid-cols-1 gap-5 border-t border-zinc-200 pt-8 sm:grid-cols-3">
          {STATS.map((s) => (
            <div key={s.label} className="flex flex-col gap-1">
              <dt className="order-2 text-[12px] font-medium uppercase tracking-[0.16em] text-zinc-500">
                {s.label}
              </dt>
              <dd className="order-1 font-mono text-[28px] font-bold tabular-nums tracking-[0.12em] text-zinc-900">
                {s.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
