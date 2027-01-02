"use client";

import { motion, useReducedMotion } from "framer-motion";
import { CAPTION, EYEBROW, INK, MUTED_BODY, MUTED_CAPTION, PROSE } from "./tokens";

const STEPS = [
  {
    number: "01",
    title: "Capture the grade",
    body: "A grader scores condition, hardware wear and box completeness against one written rubric — the same rubric, every pair, every week.",
  },
  {
    number: "02",
    title: "Verify the chain",
    body: "Serials, receipts and the seller's own hold time are checked against our registry before a listing ever reaches the floor.",
  },
  {
    number: "03",
    title: "Score it against you",
    body: "The grade and the chain stay fixed. Which parts of them we lead with shifts to whichever persona is reading the match.",
  },
];

const REVEAL = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0 },
};

export function GradingSteps() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section id="grading-steps" className="bg-white px-4 py-20 sm:px-8 sm:py-24 lg:px-14">
      <div className="mx-auto max-w-6xl">
        <p className={EYEBROW} style={{ color: "#71717b" }}>
          The grading floor
        </p>
        <h2
          className="mt-3 max-w-xl text-[clamp(1.6rem,1.1rem+1.6vw,2.3rem)] font-extrabold leading-tight tracking-[-0.02em]"
          style={{ color: INK }}
        >
          One rubric runs underneath every persona view.
        </h2>

        <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-10 lg:grid-cols-12">
          <ol className="grid grid-cols-1 gap-8 sm:grid-cols-3 lg:col-span-8">
            {STEPS.map((step, index) => (
              <motion.li
                key={step.number}
                className="fm-reveal relative list-none"
                initial={prefersReducedMotion ? false : "hidden"}
                whileInView={prefersReducedMotion ? undefined : "visible"}
                viewport={{ once: true, margin: "-80px" }}
                variants={REVEAL}
                transition={{ duration: 0.4, delay: prefersReducedMotion ? 0 : index * 0.08 }}
              >
                <span
                  aria-hidden="true"
                  className="block select-none text-[64px] font-extrabold leading-none"
                  style={{ color: "#71717b" }}
                >
                  {step.number}
                </span>
                <h3 className="mt-3 text-base font-semibold" style={{ color: INK }}>
                  {step.title}
                </h3>
                <p className={`mt-2 text-sm leading-[1.6] ${MUTED_BODY}`}>{step.body}</p>
              </motion.li>
            ))}
          </ol>

          <figure className="border-t border-zinc-200 pt-8 lg:col-span-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
            <blockquote className={`${PROSE} text-lg leading-[1.6] font-semibold`} style={{ color: INK }}>
              <span aria-hidden="true" style={{ color: "#71717b" }}>
                &ldquo;
              </span>
              The grade didn&rsquo;t change between the two accounts I tried. What the matching
              led with did.
              <span aria-hidden="true" style={{ color: "#71717b" }}>
                &rdquo;
              </span>
            </blockquote>
            <figcaption className={`${CAPTION} mt-4 ${MUTED_CAPTION}`}>
              Early tester, reseller account
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
