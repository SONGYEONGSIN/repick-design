"use client";

import { motion, useReducedMotion } from "framer-motion";
import { SearchCheck, ShieldCheck, Tag } from "lucide-react";
import { RISK_CATEGORIES, reportFor, clearCount, discountPercent, type RiskCategory } from "./data";

/**
 * Section 3 — the same category driving the hero's panel and the preview cards' highlight
 * border, read again here. No value below is a separate hardcoded stat: switching categories
 * above changes these three sentences on the same render pass.
 */
export function ValueSection({ category }: { category: RiskCategory }) {
  const reduceMotion = useReducedMotion();
  const meta = RISK_CATEGORIES.find((c) => c.id === category)!;
  const report = reportFor(category);
  const clear = clearCount(category);
  const topClear = report.find((r) => r.clear) ?? report[0];
  const verifiedClear = report.filter((r) => r.clear && r.bag.verified).length;

  const pillars = [
    {
      icon: SearchCheck,
      title: "One category, checked for real",
      body: `${clear} of 5 listings are clear on ${meta.label.toLowerCase()} — ${topClear.bag.name} leads this category.`,
    },
    {
      icon: ShieldCheck,
      title: "Verification you can check",
      body: `${verifiedClear} of the clear listings also come from a verified seller — the rest show that plainly, not quietly.`,
    },
    {
      icon: Tag,
      title: "Price you can trust",
      body: `${topClear.bag.name} is ${discountPercent(topClear.bag)}% below retail and clear on ${meta.label.toLowerCase()}.`,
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
          What this category is actually telling you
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
              <p.icon aria-hidden="true" className="size-5 text-sky-700" />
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
