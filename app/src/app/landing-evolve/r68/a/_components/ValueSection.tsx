"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Target, Percent, ShieldCheck } from "lucide-react";
import type { PoolStats } from "../data";

interface ValueSectionProps {
  stats: PoolStats;
  query: string;
}

/**
 * The three-part split, and the core mechanism's proof that it stays alive past the hero: every
 * number here is read straight from the same `PoolStats` the hero and the closing section also
 * read — lifted once in the page component, never recomputed locally — so a different search
 * changes this section without this section ever touching `scoreListings` itself.
 */
export function ValueSection({ stats, query }: ValueSectionProps) {
  const reduceMotion = useReducedMotion();
  const trimmedQuery = query.trim().length > 0 ? query.trim() : "no search yet";
  const qualifiedShare = Math.round((stats.qualifiedCount / Math.max(1, stats.total)) * 100);

  const panels = [
    {
      icon: Target,
      value: `${stats.qualifiedCount} / ${stats.total}`,
      label: "Clear a 70% match",
      body: `Still reading “${trimmedQuery}”. ${qualifiedShare}% of the pool clears the match bar at that exact phrase.`,
      bar: qualifiedShare,
    },
    {
      icon: Percent,
      value: `${stats.avgDiscountQualified}%`,
      label: "Average discount, qualified matches",
      body:
        stats.qualifiedCount > 0
          ? `Averaged only across the ${stats.qualifiedCount} listing${stats.qualifiedCount === 1 ? "" : "s"} that actually matched — never the whole pool's best case.`
          : "No listing qualifies yet, so there is nothing to average honestly — widen the search above.",
      bar: stats.avgDiscountQualified,
    },
    {
      icon: ShieldCheck,
      value: `${stats.verifiedShareQualified}%`,
      label: "Seller-verified, qualified matches",
      body: "Verification is checked against the seller's history, not claimed in the listing copy.",
      bar: stats.verifiedShareQualified,
    },
  ];

  return (
    <section className="border-b border-white/10 bg-[#0B0B0F] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="mb-10 max-w-[516px] lg:mb-14">
          <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#2DD4BF]">
            Three numbers, one search
          </p>
          <h2
            style={{ fontFamily: "var(--font-display-grotesk)" }}
            className="mt-3 text-[clamp(1.6rem,5vw,2rem)] font-extrabold leading-[1.1] tracking-[-0.02em] text-white lg:text-[clamp(1.9rem,2.6vw,2.4rem)]"
          >
            Match, price and trust move together.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {panels.map((panel, i) => {
            const Icon = panel.icon;
            return (
              <motion.div
                key={panel.label}
                initial={reduceMotion ? false : { y: 14 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.45, delay: i * 0.08 }}
                className="min-w-0 rounded-2xl border border-white/10 bg-[#121218] p-5"
              >
                <Icon aria-hidden="true" className="size-5 text-[#2DD4BF]" />
                <p className="mt-3 font-mono text-[28px] font-extrabold tracking-[0.12em] text-white">
                  {panel.value}
                </p>
                <p className="mt-1 text-[12px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">
                  {panel.label}
                </p>
                <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#2DD4BF]"
                    style={{ width: `${Math.min(100, Math.max(0, panel.bar))}%` }}
                  />
                </div>
                <p className="mt-3 text-[14px] font-normal leading-[1.6] text-[#A1A1AA]">{panel.body}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
