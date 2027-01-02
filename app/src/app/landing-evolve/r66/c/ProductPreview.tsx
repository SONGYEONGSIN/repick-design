"use client";

import Image from "next/image";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ShieldCheck, ChevronDown, Check, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { BAGS, RISK_CATEGORIES, flagFor, discountPercent, type RiskCategory } from "./data";

/**
 * Section 2 — all five listings as rich cards, independent of which single category is
 * selected in the hero. Badges sit in a row below the photo (never over it). "Full risk
 * report" is this section's own interaction: it reveals every category's status at once, not
 * just the one currently selected above — a different view of the same fixed records.
 */
export function ProductPreview({ category }: { category: RiskCategory }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();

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
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-sky-700">
            Every listing in the pool
          </p>
          <h2 className="mt-2 text-[clamp(1.5rem,3.6vw,2.1rem)] font-bold leading-tight tracking-[-0.02em] text-zinc-900">
            All five bags, full report
          </h2>
          <p className="mt-2.5 text-[15px] font-normal leading-[1.6] text-zinc-600">
            The hero above shows one category at a time. Open any card here
            for all four at once.
          </p>
        </motion.div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {BAGS.map((b, i) => {
            const open = openId === b.id;
            const selectedFlag = flagFor(b, category);
            return (
              <motion.article
                key={b.id}
                initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.4, delay: reduceMotion ? 0 : (i % 3) * 0.08 }}
                className={
                  "flex flex-col rounded-2xl border bg-white " +
                  (selectedFlag ? "border-zinc-200" : "border-sky-700")
                }
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-2xl bg-zinc-100">
                  <Image
                    src={`${b.image}?auto=format&fit=crop&w=640&q=70`}
                    alt={b.imageAlt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                </div>

                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div>
                    <h3 className="text-[15px] font-bold tracking-[-0.01em] text-zinc-900">
                      {b.name}
                    </h3>
                    <p className="mt-0.5 text-[13px] font-normal text-zinc-500">{b.blurb}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge>Grade {b.grade}</Badge>
                    <Badge>{b.flags.length === 0 ? "Clear, all categories" : `${b.flags.length} finding${b.flags.length > 1 ? "s" : ""}`}</Badge>
                    {b.verified ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-medium text-sky-700">
                        <ShieldCheck aria-hidden="true" className="size-3" />
                        Verified seller
                      </span>
                    ) : null}
                  </div>

                  <dl className="grid grid-cols-2 gap-x-3 gap-y-1 border-t border-zinc-100 pt-3 text-[12.5px]">
                    <div className="flex items-baseline justify-between gap-2">
                      <dt className="font-medium text-zinc-500">Retail</dt>
                      <dd className="font-mono font-normal tabular-nums text-zinc-500 line-through">
                        ${b.retailPrice.toLocaleString("en-US")}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                      <dt className="font-medium text-zinc-500">On repick</dt>
                      <dd className="font-mono font-bold tabular-nums text-zinc-900">
                        ${b.price.toLocaleString("en-US")}
                      </dd>
                    </div>
                  </dl>
                  <p className="-mt-1 text-[12px] font-medium text-sky-700">
                    {discountPercent(b)}% below retail
                  </p>

                  <button
                    type="button"
                    onClick={() => setOpenId(open ? null : b.id)}
                    aria-expanded={open}
                    aria-controls={`report-${b.id}`}
                    className="mt-auto flex items-center justify-between gap-2 rounded-lg border border-zinc-200 px-3 py-2 text-left text-[12.5px] font-medium text-zinc-700 hover:border-sky-700 hover:text-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700"
                  >
                    Full risk report
                    <ChevronDown
                      aria-hidden="true"
                      className={"size-4 transition-transform " + (open ? "rotate-180" : "")}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.ul
                        id={`report-${b.id}`}
                        initial={reduceMotion ? false : { opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduceMotion ? {} : { opacity: 0, y: -4 }}
                        transition={{ duration: 0.2 }}
                        className="flex flex-col gap-2 rounded-lg bg-zinc-50 p-3 text-[12.5px] font-normal text-zinc-600"
                      >
                        {RISK_CATEGORIES.map((c) => {
                          const flag = flagFor(b, c.id);
                          return (
                            <li key={c.id} className="flex items-start gap-1.5">
                              {flag ? (
                                <AlertTriangle aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-zinc-500" />
                              ) : (
                                <Check aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-sky-700" />
                              )}
                              <span>
                                <span className="font-medium text-zinc-700">{c.label}:</span>{" "}
                                {flag ? flag.note : "Clear."}
                              </span>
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
