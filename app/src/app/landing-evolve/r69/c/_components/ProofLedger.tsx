"use client";

import { motion, useReducedMotion } from "framer-motion";
import { LEDGER_ENTRIES, PULL_QUOTE } from "../lib/data";

export default function ProofLedger() {
  const reduceMotion = useReducedMotion();
  // Duplicated once so the 50%-translate loop (see globals.css `marquee` keyframe) seams cleanly.
  const track = [...LEDGER_ENTRIES, ...LEDGER_ENTRIES];

  return (
    <section id="ledger" className="border-y border-zinc-800 px-4 py-24 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-zinc-300">
          Recently cleared from batch 014
        </h2>

        <div className="group relative mt-6 overflow-hidden">
          <div className="flex w-max min-w-0 gap-3 animate-[marquee_28s_linear_infinite] motion-reduce:animate-none group-hover:[animation-play-state:paused]">
            {track.map((entry, index) => (
              <div
                key={`${entry.unit}-${index}`}
                className="flex min-w-0 shrink-0 items-center gap-3 rounded-full border border-zinc-800 bg-zinc-950/60 px-4 py-2 transition-colors duration-200 hover:border-[#10b981]/50"
              >
                <span className="shrink-0 rounded-full border border-zinc-700 px-2 py-0.5 text-xs font-semibold text-zinc-300">
                  Grade {entry.grade}
                </span>
                <span className="truncate text-sm font-normal text-zinc-400">
                  Unit #{entry.unit} · {entry.note}
                </span>
              </div>
            ))}
          </div>
        </div>

        <motion.figure
          initial={reduceMotion ? {} : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: reduceMotion ? 0 : 0.4 }}
          className="mt-14 max-w-[31rem] border-l-2 border-[#10b981] pl-6"
        >
          <blockquote>
            <span aria-hidden className="text-3xl font-extrabold leading-none text-[#10b981]">
              &ldquo;
            </span>
            <p className="mt-1 text-lg font-normal leading-relaxed text-zinc-200">
              {PULL_QUOTE.quote}
            </p>
          </blockquote>
          <figcaption className="mt-4 text-sm font-semibold text-zinc-50">
            {PULL_QUOTE.name}
            <span className="ml-2 font-normal text-zinc-400">{PULL_QUOTE.role}</span>
          </figcaption>
        </motion.figure>
      </div>
    </section>
  );
}
