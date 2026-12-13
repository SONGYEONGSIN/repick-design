"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Quote } from "lucide-react";

const TESTIMONIALS = [
  {
    quote:
      "I set the dial all the way to repick before I even opened a listing. Not because I don't trust sellers — because I don't have time to find out the hard way.",
    name: "Priya N.",
    role: "Repeat buyer",
  },
  {
    quote:
      "Three of the nine pieces I looked at graded differently once I leaned on the inspection. That's the first resale site that showed me the gap instead of hiding it.",
    name: "Marcus T.",
    role: "First-time buyer",
  },
  {
    quote:
      "My own listing's grade dropped half a letter once repick checked it. I'd rather know that before a buyer does.",
    name: "Dana K.",
    role: "Seller",
  },
] as const;

const BRANDS = ["CB2", "West Elm", "Herman Miller", "Muuto", "Article", "Room & Board", "Blu Dot", "Eames"] as const;

export function SocialProof() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="border-b border-white/10 bg-[#0B0B0F] px-4 py-16 sm:px-6 lg:px-10 lg:py-24">
      <div className="mx-auto max-w-6xl">
        <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#FBBF24]">
          From people who moved the dial
        </p>
        <h2
          style={{ fontFamily: "var(--font-display-mono)" }}
          className="mt-3 max-w-2xl text-[clamp(1.75rem,5vw,2rem)] font-extrabold leading-[1.1] tracking-[-0.02em] text-white lg:text-[clamp(2rem,3vw,2.5rem)]"
        >
          Not reviews of us. Reviews of the gap we show.
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <motion.figure
              key={t.name}
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5, delay: reduceMotion ? 0 : i * 0.08 }}
              className="min-w-0 rounded-2xl border border-white/10 p-5"
            >
              <Quote aria-hidden="true" className="size-4 text-[#FBBF24]" />
              <blockquote className="mt-3 text-[14px] font-normal leading-[1.6] text-[#D4D4D8]">
                &ldquo;{t.quote}&rdquo;
              </blockquote>
              <figcaption className="mt-4 text-[12px] font-semibold tracking-[0.02em] text-white">
                {t.name}
                <span className="font-normal text-[#A1A1AA]"> — {t.role}</span>
              </figcaption>
            </motion.figure>
          ))}
        </div>

        <div className="mt-12 border-t border-white/10 pt-6">
          <p className="mb-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">
            Inventory sourced from
          </p>
          <div className="overflow-hidden" style={{ maskImage: "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)" }}>
            <div className="flex w-max gap-10 whitespace-nowrap motion-safe:animate-[marquee_28s_linear_infinite] motion-reduce:animate-none">
              {[...BRANDS, ...BRANDS].map((b, i) => (
                <span key={`${b}-${i}`} className="text-[13px] font-semibold tracking-[0.02em] text-[#A1A1AA]">
                  {b}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
