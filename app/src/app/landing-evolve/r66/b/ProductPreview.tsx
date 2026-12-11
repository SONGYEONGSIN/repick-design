"use client";

import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ShieldCheck, ChevronDown, Check, X } from "lucide-react";
import { useState } from "react";
import { CHECKS, receiptFor, discountPercent, type CheckId } from "./data";

/**
 * Section 2 — the current top three, by the SAME checklist the hero's receipt sets. Badges sit
 * in a row below the photo (never over it). "Verification checklist" is this section's own
 * interaction: it reveals each listing's actual completed/missing checks against what you're
 * currently requiring, not a decorative flourish.
 */
export function ProductPreview({ required }: { required: CheckId[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();
  const top3 = [...receiptFor(required)]
    .sort((a, b) => b.coverage - a.coverage || a.jacket.price - b.jacket.price)
    .slice(0, 3);

  return (
    <section className="bg-zinc-50 px-4 py-14 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.4 }}
          className="max-w-[34rem]"
        >
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-cyan-700">
            Your current top three
          </p>
          <h2 className="mt-2 text-[clamp(1.5rem,3.6vw,2.1rem)] font-bold leading-tight tracking-[-0.02em] text-zinc-900">
            Ranked by the bar you just set
          </h2>
          <p className="mt-2.5 text-[15px] font-normal leading-[1.6] text-zinc-600">
            Each card shows exactly which checks its seller completed — and which
            of those you&rsquo;re currently requiring.
          </p>
        </motion.div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {top3.map((r, i) => {
            const open = openId === r.jacket.id;
            const j = r.jacket;
            return (
              <motion.article
                key={j.id}
                initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.4, delay: reduceMotion ? 0 : i * 0.08 }}
                className="flex flex-col rounded-2xl border border-zinc-200 bg-white"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-2xl bg-zinc-100">
                  <Image
                    src={`${j.image}?auto=format&fit=crop&w=640&q=70`}
                    alt={j.imageAlt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                </div>

                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div>
                    <h3 className="text-[15px] font-bold tracking-[-0.01em] text-zinc-900">
                      {j.name}
                    </h3>
                    <p className="mt-0.5 text-[13px] font-normal text-zinc-500">{j.blurb}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge>{r.coverage}% coverage</Badge>
                    <Badge>Grade {j.grade}</Badge>
                    {j.verified ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-cyan-50 px-2 py-0.5 text-[11px] font-medium text-cyan-700">
                        <ShieldCheck aria-hidden="true" className="size-3" />
                        Verified seller
                      </span>
                    ) : null}
                  </div>

                  <dl className="grid grid-cols-2 gap-x-3 gap-y-1 border-t border-zinc-100 pt-3 text-[12.5px]">
                    <div className="flex items-baseline justify-between gap-2">
                      <dt className="font-medium text-zinc-500">Retail</dt>
                      <dd className="font-mono font-normal tabular-nums text-zinc-500 line-through">
                        ${j.retailPrice.toLocaleString("en-US")}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                      <dt className="font-medium text-zinc-500">On repick</dt>
                      <dd className="font-mono font-bold tabular-nums text-zinc-900">
                        ${j.price.toLocaleString("en-US")}
                      </dd>
                    </div>
                  </dl>
                  <p className="-mt-1 text-[12px] font-medium text-cyan-700">
                    {discountPercent(j)}% below retail
                  </p>

                  <button
                    type="button"
                    onClick={() => setOpenId(open ? null : j.id)}
                    aria-expanded={open}
                    aria-controls={`checklist-${j.id}`}
                    className="mt-auto flex items-center justify-between gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-left text-[12.5px] font-medium text-zinc-700 hover:border-cyan-700 hover:text-cyan-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700"
                  >
                    Verification checklist
                    <ChevronDown
                      aria-hidden="true"
                      className={"size-4 transition-transform " + (open ? "rotate-180" : "")}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.ul
                        id={`checklist-${j.id}`}
                        initial={reduceMotion ? false : { opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduceMotion ? {} : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.2 }}
                        className="flex flex-col gap-1.5 rounded-lg bg-zinc-50 p-3 text-[12.5px] font-normal text-zinc-600"
                      >
                        {CHECKS.map((c) => {
                          const done = j.completed.includes(c.id);
                          const isRequired = required.includes(c.id);
                          return (
                            <li key={c.id} className="flex items-center justify-between gap-2">
                              <span className="flex items-center gap-1.5">
                                {done ? (
                                  <Check aria-hidden="true" className="size-3.5 shrink-0 text-cyan-700" />
                                ) : (
                                  <X aria-hidden="true" className="size-3.5 shrink-0 text-zinc-400" />
                                )}
                                {c.label}
                              </span>
                              {isRequired ? (
                                <span className="text-[11px] font-medium text-cyan-700">
                                  required
                                </span>
                              ) : null}
                            </li>
                          );
                        })}
                      </motion.ul>
                    )}
                  </AnimatePresence>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-700">
      {children}
    </span>
  );
}
