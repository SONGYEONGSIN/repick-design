"use client";

import { motion, useReducedMotion } from "framer-motion";

type Block = {
  number: string;
  heading: string;
  body: string;
};

const BLOCKS: Block[] = [
  {
    number: "01",
    heading: "The handle is the whole feature",
    body: "Move it once and three different things update together: the chart marks where you landed, the listings swap to match, and the percentage recalculates from the same twelve numbers. None of it drifts out of sync, because all three read the same record.",
  },
  {
    number: "02",
    heading: "Grades aren't adjectives",
    body: "Every listing carries a numeric condition score, not just a word. A watch marked 9.1 and one marked 7.9 might both sound “excellent” in a casual description, but they're not the same purchase — we show the number first.",
  },
  {
    number: "03",
    heading: "The month you pick follows you down",
    body: "Whatever month the handle sits on when you reach the bottom of this page is the month referenced in the button there, too. Scroll past this section and you'll see it carried through.",
  },
];

export default function ValueSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section
      aria-labelledby="value-heading"
      className="mx-auto max-w-[1180px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24"
    >
      <motion.p
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="text-[11px] font-semibold uppercase tracking-[0.28em] text-teal-300"
      >
        What the handle is doing
      </motion.p>
      <motion.h2
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.5, ease: "easeOut", delay: reduceMotion ? 0 : 0.05 }}
        id="value-heading"
        className="mt-3 max-w-[38rem] text-[26px] font-extrabold leading-tight tracking-[-0.02em] text-white lg:text-[32px]"
      >
        One motion, three readouts that stay in sync.
      </motion.h2>

      <div className="mt-8 grid grid-cols-1 gap-x-10 gap-y-12 lg:grid-cols-3">
        {BLOCKS.map((block, i) => (
          <motion.div
            key={block.number}
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.5, ease: "easeOut", delay: reduceMotion ? 0 : i * 0.08 }}
            className="relative"
          >
            <span
              aria-hidden="true"
              className="block select-none text-[76px] font-extrabold leading-none tracking-[-0.02em] text-zinc-500"
            >
              {block.number}
            </span>
            <h3 className="mt-2 text-[19px] font-semibold tracking-[-0.02em] text-white">
              {block.heading}
            </h3>
            <p className="mt-3 max-w-[31rem] text-[15px] font-normal leading-[1.6] text-zinc-400">
              {block.body}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
