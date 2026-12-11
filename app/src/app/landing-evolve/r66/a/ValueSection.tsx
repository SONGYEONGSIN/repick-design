"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Gauge, ShieldCheck, Tag } from "lucide-react";
import { rankedSneakers, discountPercent, type Weights } from "./data";

/**
 * Section 3 — the same weights driving the hero's sliders and the preview cards, read again
 * here. No value below is a separate hardcoded stat: widening or narrowing the weights above
 * changes these three sentences on the same render pass.
 */
export function ValueSection({ weights }: { weights: Weights }) {
  const reduceMotion = useReducedMotion();
  const ranked = rankedSneakers(weights);
  const top = ranked[0];
  const runnerUp = ranked[1];
  const verifiedInTop3 = ranked.slice(0, 3).filter((r) => r.sneaker.verified).length;
  const dominant = (["price", "condition", "speed"] as const).reduce((a, b) =>
    weights[b] > weights[a] ? b : a,
  );
  const dominantLabel = { price: "price", condition: "condition", speed: "delivery speed" }[
    dominant
  ];

  const pillars = [
    {
      icon: Gauge,
      title: "A score that moves with you",
      body: `With ${dominantLabel} weighted highest, ${top.sneaker.name} leads at ${top.score} — ${runnerUp.score} points ahead of ${runnerUp.sneaker.name}.`,
    },
    {
      icon: ShieldCheck,
      title: "Verification you can check",
      body: `${verifiedInTop3} of your current top 3 come from a verified seller — the rest show that plainly, not quietly.`,
    },
    {
      icon: Tag,
      title: "Price you can trust",
      body: `${top.sneaker.name} is ${discountPercent(top.sneaker)}% below retail at the weighting you just set.`,
    },
  ];

  return (
    <section className="bg-[#0B0B0F] px-4 py-14 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <motion.h2
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.4 }}
          className="max-w-[28rem] text-[clamp(1.5rem,3.6vw,2.1rem)] font-bold leading-tight tracking-[-0.02em] text-white"
        >
          What your weighting is actually telling you
        </motion.h2>

        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {pillars.map((p, i) => (
            <motion.div
              key={p.title}
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: reduceMotion ? 0 : i * 0.1 }}
              className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5"
            >
              <p.icon aria-hidden="true" className="size-5 text-[#7ccf00]" />
              <h3 className="mt-3 text-[15px] font-bold tracking-[-0.01em] text-white">
                {p.title}
              </h3>
              <p className="mt-1.5 text-[13.5px] font-normal leading-[1.6] text-zinc-400">
                {p.body}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
