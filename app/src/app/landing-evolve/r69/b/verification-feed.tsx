"use client";

import { motion } from "framer-motion";
import { Quote, ShieldCheck } from "lucide-react";
import { VERIFICATIONS } from "./data";
import { MUTED_TEXT, PROSE_WIDTH_QUOTE } from "./tokens";

// Social proof with its own layout: a large editorial pull-quote on the left, a compact
// verification ledger on the right — not a logo row, not a repeated testimonial-card grid.
export function VerificationFeed() {
  return (
    <section className="bg-[#F3F6F5] px-4 py-24 sm:px-8 lg:px-14">
      <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-12 lg:gap-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="lg:col-span-7"
        >
          <Quote className="h-8 w-8 text-[#0C7C72]" aria-hidden="true" />
          <blockquote
            className={`mt-3 text-[1.5rem] leading-snug text-[#0E1412] sm:text-[1.875rem] ${PROSE_WIDTH_QUOTE}`}
            style={{ fontFamily: "var(--font-display-wide)", fontWeight: 800, letterSpacing: "-0.02em" }}
          >
            The grade on the tag matched the jacket in my hands, seam for seam.
          </blockquote>
          <p className={`mt-3 text-sm font-normal ${MUTED_TEXT}`}>
            Marisol T. — bought the Beta AR Jacket above
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
          className="lg:col-span-5"
        >
          <ul className="space-y-3">
            {VERIFICATIONS.map((entry, index) => (
              <li
                key={`${entry.item}-${index}`}
                className="flex items-start gap-2.5 rounded-xl border border-zinc-200 bg-white p-3"
              >
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0C7C72]" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-[#0E1412]">
                    {entry.item}{" "}
                    <span className="font-normal text-zinc-600">· Grade {entry.grade}</span>
                  </p>
                  <p className="text-xs font-normal text-zinc-600">
                    {entry.location} — {entry.note}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}
