"use client";

import { motion, useReducedMotion } from "framer-motion";
import { discountPercent, formatPrice, type Bucket, type Listing } from "../data";

interface ValueSectionProps {
  filtered: Listing[];
  buckets: Bucket[];
  count: number;
}

/**
 * Three short columns, each pointing at a different consequence of the same slider drag — never a
 * second filter, always a derived read of the `filtered`/`buckets` props this component receives.
 * Scroll reveal here animates `transform` only (a translateY slide), so the section is already
 * fully visible in the server-rendered HTML before any JS runs.
 */
export function ValueSection({ filtered, buckets, count }: ValueSectionProps) {
  const reduceMotion = useReducedMotion();
  const topBucket = buckets.reduce((a, b) => (b.count > a.count ? b : a), buckets[0]);
  const gradedWell = filtered.filter((l) => l.grade === "A" || l.grade === "A-").length;
  const avgDiscount =
    filtered.length > 0
      ? Math.round(filtered.reduce((sum, l) => sum + discountPercent(l), 0) / filtered.length)
      : 0;

  const columns = [
    {
      eyebrow: "Distribution",
      title: "The shape, not just the count",
      body:
        topBucket && topBucket.count > 0
          ? `Right now, ${formatPrice(topBucket.lower)}–${formatPrice(topBucket.upper)} holds more matches than any other slice of your band — that's where to look first, not the midpoint.`
          : "Widen the band in the hero and this column will point at the densest slice of it.",
    },
    {
      eyebrow: "Condition",
      title: "A grade that holds its price",
      body: `${gradedWell} of ${count || 0} listings in range carry an A or A- condition grade — the same scale the seller agreed to before the price was ever set.`,
    },
    {
      eyebrow: "Consistency",
      title: "One source, every number",
      body: `Average discount against retail in this band sits at ${avgDiscount}%. Move the slider and this figure, the cards, and the bars above all shift together — never one at a time.`,
    },
  ];

  return (
    <section className="border-b border-white/10 bg-[#0B0B0F] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <motion.h2
          initial={reduceMotion ? false : { y: 16 }}
          whileInView={{ y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          style={{ fontFamily: "var(--font-display-wide)" }}
          className="max-w-2xl text-[clamp(1.75rem,5vw,2rem)] font-extrabold leading-[1.1] tracking-[-0.02em] text-white lg:text-[clamp(2rem,3vw,2.5rem)]"
        >
          One slider is doing more than filtering.
        </motion.h2>

        <div className="mt-10 grid gap-8 sm:grid-cols-3 sm:gap-6 lg:mt-14">
          {columns.map((col, i) => (
            <motion.div
              key={col.title}
              initial={reduceMotion ? false : { y: 16 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
            >
              <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#FDA4AF]">
                {col.eyebrow}
              </p>
              <h3 className="mt-2 text-[17px] font-extrabold leading-[1.25] tracking-[-0.02em] text-white">
                {col.title}
              </h3>
              <p className="mt-2.5 text-[14.5px] font-normal leading-[1.6] text-[#A1A1AA]">
                {col.body}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
