"use client";

import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { DEALBREAKERS, type PoolResult } from "./data";

interface DealbreakerPanelProps {
  activeIds: string[];
  onToggle: (id: string) => void;
  poolResult: PoolResult;
  totalCount: number;
}

export default function DealbreakerPanel({
  activeIds,
  onToggle,
  poolResult,
  totalCount,
}: DealbreakerPanelProps) {
  const [nearMissOpen, setNearMissOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const { survivorCount, avgPrice, avgDiscountPct, nearMisses } = poolResult;

  return (
    <section id="dealbreakers" className="scroll-mt-10 bg-zinc-50 px-5 py-24 sm:px-8 sm:py-28 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <p className="font-sans text-xs font-bold uppercase tracking-[0.28em] text-indigo-600">
              Set your limits
            </p>
            <h2
              className="mt-4 font-extrabold tracking-[-0.02em] text-zinc-950"
              style={{ fontFamily: "var(--font-display-wide)", fontSize: "clamp(1.9rem, 1.5rem + 2vw, 3rem)" }}
            >
              Flip what you won&rsquo;t accept.
            </h2>
            <p className="mt-4 max-w-[492px] font-sans text-base font-normal text-zinc-600" style={{ lineHeight: 1.6 }}>
              Each switch below is a hard line, not a preference. Turn one on
              and every pair that fails it leaves the pool for good &mdash;
              no ranking, no partial credit.
            </p>

            <div className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6">
              <p className="font-sans text-xs font-bold uppercase tracking-[0.12em] text-zinc-500">
                Pairs left
              </p>
              <p className="mt-1 font-sans text-5xl font-extrabold tabular-nums tracking-[-0.02em] text-zinc-950">
                {survivorCount}
                <span className="text-xl font-bold text-zinc-500"> / {totalCount}</span>
              </p>
              <div className="mt-5 grid grid-cols-2 gap-4 border-t border-zinc-200 pt-5">
                <div>
                  <p className="font-sans text-[11px] font-bold uppercase tracking-[0.12em] text-zinc-500">
                    Avg. price
                  </p>
                  <p className="mt-1 font-sans text-xl font-extrabold tabular-nums text-zinc-950">
                    {survivorCount > 0 ? `$${avgPrice}` : "—"}
                  </p>
                </div>
                <div>
                  <p className="font-sans text-[11px] font-bold uppercase tracking-[0.12em] text-zinc-500">
                    Avg. discount
                  </p>
                  <p className="mt-1 font-sans text-xl font-extrabold tabular-nums text-zinc-950">
                    {survivorCount > 0 ? `${avgDiscountPct}%` : "—"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div role="group" aria-label="Dealbreaker rules" className="flex flex-wrap gap-2.5">
              {DEALBREAKERS.map((rule) => {
                const active = activeIds.includes(rule.id);
                return (
                  <button
                    key={rule.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onToggle(rule.id)}
                    className={
                      active
                        ? "rounded-full bg-indigo-700 px-4 py-2.5 font-sans text-sm font-bold text-white transition-colors hover:bg-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-700"
                        : "rounded-full border border-zinc-300 bg-white px-4 py-2.5 font-sans text-sm font-bold text-zinc-800 transition-colors hover:border-indigo-400 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                    }
                  >
                    {rule.label}
                  </button>
                );
              })}
            </div>

            <p className="mt-4 font-sans text-xs font-normal uppercase tracking-[0.16em] text-zinc-500">
              {activeIds.length === 0
                ? "No rules active yet — the full pool is showing."
                : `${activeIds.length} rule${activeIds.length === 1 ? "" : "s"} active`}
            </p>

            <div className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6">
              <div className="flex items-center justify-between gap-4">
                <p className="font-sans text-sm font-bold text-zinc-950">
                  Closest near-misses
                </p>
                <button
                  type="button"
                  aria-expanded={nearMissOpen}
                  disabled={activeIds.length === 0}
                  onClick={() => setNearMissOpen((v) => !v)}
                  className="font-sans text-xs font-bold text-indigo-600 hover:text-indigo-800 disabled:cursor-not-allowed disabled:text-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                  {nearMissOpen ? "Hide" : `Show (${nearMisses.length})`}
                </button>
              </div>

              <AnimatePresence initial={false}>
                {nearMissOpen && activeIds.length > 0 && (
                  <motion.div
                    key="near-miss-list"
                    initial={reduceMotion ? { opacity: 1, height: "auto" } : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={reduceMotion ? { opacity: 1, height: "auto" } : { opacity: 0, height: 0 }}
                    transition={{ duration: reduceMotion ? 0 : 0.22 }}
                    className="overflow-hidden"
                  >
                    {nearMisses.length === 0 ? (
                      <p className="mt-4 font-sans text-sm font-normal text-zinc-600">
                        Nothing is one rule away right now &mdash; the pool
                        split cleanly.
                      </p>
                    ) : (
                      <ul className="mt-4 flex flex-col gap-3">
                        {nearMisses.map(({ listing, excludedBy }) => (
                          <li
                            key={listing.id}
                            className="flex min-w-0 items-center justify-between gap-3 rounded-xl bg-zinc-50 px-4 py-3"
                          >
                            <span className="min-w-0 truncate font-sans text-sm font-bold text-zinc-950">
                              {listing.name}
                            </span>
                            <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-1 font-sans text-[11px] font-bold text-indigo-700">
                              Excluded by: {excludedBy.shortLabel}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
