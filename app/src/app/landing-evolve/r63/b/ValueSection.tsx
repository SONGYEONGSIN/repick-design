"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Eye, ShieldCheck, Tag } from "lucide-react";
import { COLOR } from "./theme";
import { NUM_LISTINGS } from "./data";

const VALUES = [
  {
    icon: Eye,
    title: "Condition, graded not guessed",
    body: "AI reviews listing photos against a fixed rubric and flags every defect by name, so your tolerance tags mean exactly what they say.",
  },
  {
    icon: ShieldCheck,
    title: "Sellers, verified not vouched",
    body: "Dispatch history is checked against the turnaround you require, not a promise in the listing description.",
  },
  {
    icon: Tag,
    title: "Price, benchmarked not asked",
    body: "Discounts are set against comparable recent sales, not whatever the seller first typed into the box.",
  },
] as const;

/**
 * Scroll trigger (interaction 2 of 4): the arithmetic strip below the three
 * value props is NOT pre-rendered and faded — it mounts for the first time
 * once this section crosses the viewport, via framer-motion's
 * onViewportEnter callback setting real React state. That state also drives
 * an aria-live announcement, so the "reveal" is a genuine content change for
 * assistive tech, not a cosmetic opacity trick layered on static markup.
 */
export function ValueSection() {
  const [revealed, setRevealed] = useState(false);
  const reduceMotion = useReducedMotion();

  return (
    <section className="px-4 py-14 sm:px-6 lg:px-10 lg:py-20" aria-labelledby="value-heading">
      <div className="mx-auto max-w-6xl">
        <p className="text-[11px] font-semibold" style={{ color: COLOR.muted, letterSpacing: "0.28em" }}>
          THE VALUE, IN THREE PARTS
        </p>
        <h2
          id="value-heading"
          className="mt-2 text-2xl font-extrabold lg:text-3xl"
          style={{ fontFamily: "var(--font-display-mono)", color: COLOR.ink, letterSpacing: "-0.01em" }}
        >
          Why the count is trustworthy
        </h2>

        <dl className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-6">
          {VALUES.map(({ icon: Icon, title, body }) => (
            <div key={title} className="min-w-0">
              <dt className="flex items-start gap-2">
                <Icon size={18} aria-hidden="true" className="mt-0.5 shrink-0" style={{ color: COLOR.accentStrong }} />
                <span className="text-sm font-semibold" style={{ color: COLOR.ink }}>
                  {title}
                </span>
              </dt>
              <dd className="mt-2 max-w-[430px] text-sm leading-relaxed" style={{ color: COLOR.fgSoft }}>
                {body}
              </dd>
            </div>
          ))}
        </dl>

        <motion.div
          className="mt-10 min-w-0 rounded-xl p-4 lg:p-5"
          style={{ backgroundColor: COLOR.surface, border: `1px solid ${COLOR.border}` }}
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          onViewportEnter={() => setRevealed(true)}
          transition={reduceMotion ? { duration: 0 } : { duration: 0.4, ease: "easeOut" }}
        >
          <p className="text-[11px] font-semibold" style={{ color: COLOR.muted, letterSpacing: "0.16em" }}>
            FIG. 02 — HOW THE {NUM_LISTINGS} IS BUILT
          </p>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: COLOR.fgSoft }} aria-live="polite">
            {revealed
              ? `8 defect combinations × 4 turnaround windows × 3 repeats = ${NUM_LISTINGS} listings, fully crossed — every tag you toggle filters this same set, nothing smaller.`
              : "Scroll to reveal how the catalog is built."}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
