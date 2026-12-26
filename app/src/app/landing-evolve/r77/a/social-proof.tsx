"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Star } from "lucide-react";

const QUOTES = [
  {
    quote:
      "I put Condition first and Price last on purpose — the bike that came up #1 was the one I actually kept. The math matched how I actually shop.",
    name: "Priya K.",
    role: "Bought a Solstice Allroad Ti",
  },
  {
    quote:
      "Dragging Seller Trust to the top changed the whole leaderboard in front of me. That's the first marketplace ranking I've trusted without reading forty reviews first.",
    name: "Devon A.",
    role: "Bought a Harbor Line Step-Through",
  },
  {
    quote:
      "The grade on my frame matched what showed up on my porch, down to the scuff on the left chainstay. That's the whole pitch, honestly.",
    name: "Marisol T.",
    role: "Bought a Trail Forge GX",
  },
];

const STATS = [
  { value: "38,400+", label: "matched trades completed" },
  { value: "4.9 / 5", label: "average buyer rating" },
  { value: "92%", label: "keep their first AI match" },
];

export function SocialProof() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="border-t border-zinc-200 px-6 py-24 sm:px-10 lg:px-16 lg:py-28">
      <div className="mx-auto max-w-[1200px]">
        <p className="text-[13px] font-normal tracking-[0.28em] text-zinc-500">
          FROM PEOPLE WHO RANKED THEIRS
        </p>
        <h2 className="mt-4 max-w-[28rem] text-[clamp(1.75rem,5vw,2.5rem)] font-extrabold leading-[1.05] tracking-[-0.01em] text-[#111113] font-[family-name:var(--font-display-wide)]">
          They dragged the chips. The match held up.
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {QUOTES.map((item, index) => (
            <motion.figure
              key={item.name}
              initial={{ opacity: prefersReducedMotion ? 1 : 0, y: prefersReducedMotion ? 0 : 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: prefersReducedMotion ? 0 : index * 0.08 }}
              className="flex flex-col rounded-[16px] border border-zinc-200 bg-white p-7"
            >
              <div className="flex gap-0.5" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, starIndex) => (
                  <Star
                    key={starIndex}
                    className="h-3.5 w-3.5"
                    style={{ color: "#047857", fill: "#047857" }}
                  />
                ))}
              </div>
              <blockquote className="mt-4 max-w-[22rem] text-[15px] leading-[1.6] text-[#111113]">
                &ldquo;{item.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-5 text-[13px] text-zinc-500">
                <span className="font-semibold text-[#111113]">{item.name}</span> — {item.role}
              </figcaption>
            </motion.figure>
          ))}
        </div>

        <dl className="mt-14 grid grid-cols-1 gap-8 border-t border-zinc-200 pt-10 sm:grid-cols-3">
          {STATS.map((stat) => (
            <div key={stat.label}>
              <dd className="text-[clamp(1.75rem,4vw,2.25rem)] font-extrabold text-[#111113]">
                {stat.value}
              </dd>
              <dt className="mt-1 text-[12px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                {stat.label}
              </dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
