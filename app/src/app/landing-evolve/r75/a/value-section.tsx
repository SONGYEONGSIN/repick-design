"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Eye, Settings2, PackageCheck } from "lucide-react";
import { categoryStats } from "./data";

const COPY: Record<string, { icon: typeof Eye; title: string; body: string }> = {
  cosmetic: {
    icon: Eye,
    title: "Surface & cosmetic",
    body: "Scuffs, stains and discoloration a buyer would notice before they'd notice anything else. Usually the smallest single deduction, almost always present.",
  },
  mechanical: {
    icon: Settings2,
    title: "Function & mechanical",
    body: "Whatever makes the item actually work — a shutter, a zipper, a sole bond. These cost the most per flag because they change what the item can still do.",
  },
  completeness: {
    icon: PackageCheck,
    title: "Completeness & accessories",
    body: "The box, the strap, the original crown. Nothing is broken, but the set isn't whole, so the number moves down a smaller, steadier amount.",
  },
};

export function ValueSection() {
  const reduceMotion = useReducedMotion();
  const stats = categoryStats();

  return (
    <section className="px-6 py-24 sm:px-10 lg:px-16 lg:py-32" aria-labelledby="value-heading">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex items-baseline gap-3">
          <span aria-hidden className="font-[family-name:var(--font-mono)] text-xs tabular-nums text-[#A78BFA]">
            03
          </span>
          <p className="text-xs font-semibold tracking-[0.28em] text-[#A78BFA] uppercase">
            How the number moves
          </p>
        </div>
        <h2
          id="value-heading"
          className="mt-4 max-w-[36rem] font-[family-name:var(--font-display-grotesk)] text-[clamp(1.75rem,3.5vw,2.75rem)] leading-[1.08] font-extrabold tracking-[-0.02em] text-white"
        >
          Three kinds of flag, three different weights.
        </h2>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.25 }}
          variants={{ hidden: {}, show: { transition: { staggerChildren: reduceMotion ? 0 : 0.08 } } }}
          className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-3"
        >
          {stats.map((stat) => {
            const copy = COPY[stat.category];
            const Icon = copy.icon;
            return (
              <motion.div
                key={stat.category}
                variants={{
                  hidden: reduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 },
                  show: { opacity: 1, y: 0 },
                }}
                transition={{ duration: reduceMotion ? 0.01 : 0.4, ease: "easeOut" }}
                className="min-w-0 border-t border-white/10 pt-5"
              >
                <Icon className="size-5 text-[#A78BFA]" aria-hidden />
                <h3 className="mt-3 text-base font-semibold text-white">{copy.title}</h3>
                <p className="mt-2 text-sm leading-[1.6] text-[#A1A1AA]">{copy.body}</p>
                <p className="mt-4 text-xs tracking-[0.12em] text-[#A1A1AA] uppercase">
                  Across the five samples above
                </p>
                <p className="tabular-nums text-2xl font-extrabold text-white">
                  −${stat.average}
                  <span className="ml-1.5 text-sm font-normal text-[#A1A1AA]">avg / flag</span>
                </p>
                <p className="tabular-nums text-xs text-[#A1A1AA]">
                  {stat.count} flags · ${stat.sum} total
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
