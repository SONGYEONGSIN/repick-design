"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { DEFECTS, GRADE_BANDS } from "./data";
import Reveal from "./reveal";

function DeductionScheduleList() {
  return (
    <ul className="mt-4 grid grid-cols-1 gap-3 border-t border-zinc-200 pt-4 sm:grid-cols-2">
      {DEFECTS.map((defect) => (
        <li
          key={defect.id}
          className="flex items-start justify-between gap-3 rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3"
        >
          <div>
            <p className="text-sm font-semibold text-zinc-900">{defect.name}</p>
            <p className="mt-1 text-sm font-normal leading-[1.6] text-zinc-600">{defect.note}</p>
          </div>
          <span className="shrink-0 text-sm font-semibold text-zinc-900">
            -${defect.deductionUsd}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function GradingTable() {
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  return (
    <section id="how-grading-works" className="border-b border-zinc-200 bg-white py-16 sm:py-20">
      <div className="mx-auto w-full max-w-[1180px] px-6 lg:px-10">
        <Reveal>
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-teal-700">
            The rubric
          </p>
          <h2 className="mt-3 max-w-2xl text-2xl font-extrabold tracking-[-0.02em] text-zinc-900 sm:text-3xl">
            Five flags, one deduction total, one grade
          </h2>
          <p className="mt-3 max-w-[33rem] text-[17px] font-normal leading-[1.6] text-zinc-700">
            The grade in the tagger above isn&apos;t picked by a seller — it falls straight out
            of the deduction total, the same way for every pair on the platform.
          </p>
        </Reveal>

        <Reveal delay={0.08} className="relative mt-8 overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-left">
            <caption className="sr-only">
              Deduction total ranges mapped to the grade they produce
            </caption>
            <thead>
              <tr className="border-b border-zinc-200">
                <th scope="col" className="py-3 pr-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
                  Deduction total
                </th>
                <th scope="col" className="py-3 pr-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
                  Grade
                </th>
                <th scope="col" className="py-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
                  What that usually means
                </th>
              </tr>
            </thead>
            <tbody>
              {GRADE_BANDS.map((band) => (
                <tr key={band.grade} className="border-b border-zinc-100 last:border-0">
                  <td className="py-3 pr-4 text-sm font-normal text-zinc-700">{band.range}</td>
                  <td className="py-3 pr-4">
                    <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-teal-700 px-2 text-sm font-extrabold text-white">
                      {band.grade}
                    </span>
                  </td>
                  <td className="py-3 text-sm font-normal text-zinc-700">{band.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>

        <Reveal delay={0.12} className="mt-6">
          <button
            type="button"
            aria-expanded={open}
            aria-controls="deduction-schedule"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 transition-colors hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            See the full deduction schedule
            <ChevronDown
              aria-hidden="true"
              className={`h-4 w-4 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : "rotate-0"}`}
            />
          </button>

          {/* Always present so aria-controls keeps pointing at a real element, open or closed. */}
          <div id="deduction-schedule">
            {reduceMotion ? (
              open && <DeductionScheduleList />
            ) : (
              <AnimatePresence initial={false}>
                {open && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                  >
                    <DeductionScheduleList />
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
