"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Sparkles, ShieldCheck, Tag } from "lucide-react";
import {
  LISTINGS,
  discountPercent,
  topMatch,
  bestIdsForRow,
} from "./data";

/**
 * Section 3 — the same selection state driving the hero's table, read again here. No value
 * below is a separate hardcoded stat: each pillar quotes the live selection, so widening or
 * narrowing the hero's picks changes these numbers on the same render pass.
 */
export function ValueSection({ selectedIds }: { selectedIds: string[] }) {
  const reduceMotion = useReducedMotion();
  const selected = LISTINGS.filter((l) => selectedIds.includes(l.id));
  const best = topMatch(selected);
  const verifiedCount = selected.filter((l) => l.verified).length;
  const discountLeaderId = [...bestIdsForRow("discount", selected)][0];
  const discountLeader = selected.find((l) => l.id === discountLeaderId) ?? null;

  const pillars = [
    {
      icon: Sparkles,
      title: "AI match, recomputed per pick",
      body: best
        ? `Across your current ${selected.length} picks, ${best.name} leads the match score at ${best.match}%.`
        : "Select listings above to see which one the model ranks highest.",
    },
    {
      icon: ShieldCheck,
      title: "Verification you can check",
      body: `${verifiedCount} of your ${selected.length} selected listings come from a verified seller — the rest show that plainly, not quietly.`,
    },
    {
      icon: Tag,
      title: "Price you can trust",
      body: discountLeader
        ? `${discountLeader.name} is ${discountPercent(discountLeader)}% below retail — the deepest cut in this comparison.`
        : "Add listings to see which one cuts deepest below retail.",
    },
  ];

  return (
    <section className="bg-white px-4 py-14 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <motion.h2
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.4 }}
          className="max-w-[28rem] text-[clamp(1.5rem,3.6vw,2.1rem)] font-bold leading-tight tracking-[-0.02em] text-zinc-900"
        >
          What the comparison is actually telling you
        </motion.h2>

        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          {pillars.map((p, i) => (
            <motion.div
              key={p.title}
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.4, delay: reduceMotion ? 0 : i * 0.1 }}
              className="rounded-2xl border border-zinc-200 bg-zinc-50 p-5"
            >
              <p.icon aria-hidden="true" className="size-5 text-teal-700" />
              <h3 className="mt-3 text-[15px] font-bold tracking-[-0.01em] text-zinc-900">
                {p.title}
              </h3>
              <p className="mt-1.5 text-[13.5px] font-normal leading-[1.6] text-zinc-600">
                {p.body}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
