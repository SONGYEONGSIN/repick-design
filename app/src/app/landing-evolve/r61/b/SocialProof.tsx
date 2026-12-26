"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Quote, Star } from "lucide-react";
import { COLOR } from "./theme";

const TESTIMONIALS = [
  {
    id: "t1",
    quote:
      "I watched the grading badge lock in before I checked out. That's the first time a resale site showed me its work instead of asking me to trust it.",
    name: "Priya N.",
    role: "Verified buyer",
  },
  {
    id: "t2",
    quote:
      "Listed three phones last quarter. Every one cleared diagnostics before a buyer even opened the listing page.",
    name: "Marcus T.",
    role: "repick seller, 4.9★ rating",
  },
  {
    id: "t3",
    quote:
      "The confidence score only goes up as checks complete — never down. Simple rule, and it matches how I'd grade hardware myself.",
    name: "Ella R.",
    role: "Independent refurbisher",
  },
];

export function SocialProof() {
  const reduce = useReducedMotion();

  return (
    <section className="relative px-4 py-16 sm:px-6 lg:px-10 lg:py-28" style={{ backgroundColor: COLOR.bg }}>
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold" style={{ color: COLOR.muted, letterSpacing: "0.28em" }}>
              SOCIAL PROOF
            </p>
            <h2
              className="mt-2 max-w-[560px] text-3xl font-extrabold sm:text-4xl"
              style={{ color: COLOR.fg, letterSpacing: "-0.02em" }}
            >
              Trusted by people who check the work.
            </h2>
          </div>
          <div className="flex items-center gap-1.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} size={16} aria-hidden="true" fill={COLOR.accentTint} style={{ color: COLOR.accentTint }} />
            ))}
            <span className="ml-1 text-sm font-semibold" style={{ color: COLOR.fgSoft }}>
              4.8 / 5 average buyer rating
            </span>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3 lg:mt-14">
          {TESTIMONIALS.map((t, i) => (
            <motion.figure
              key={t.id}
              initial={reduce ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: reduce ? 0 : i * 0.08, ease: "easeOut" }}
              className="relative rounded-2xl p-6"
              style={{ backgroundColor: COLOR.surface, border: `1px solid ${COLOR.border}` }}
            >
              <Quote
                aria-hidden="true"
                size={32}
                style={{ color: COLOR.accentTint }}
                className="mb-2"
              />
              <blockquote
                className="text-sm leading-relaxed"
                style={{ color: COLOR.fgSoft, lineHeight: 1.6 }}
              >
                {t.quote}
              </blockquote>
              <figcaption className="mt-4 text-xs" style={{ color: COLOR.muted }}>
                <span className="font-semibold" style={{ color: COLOR.fgSoft }}>
                  {t.name}
                </span>{" "}
                — {t.role}
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
