"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, XCircle } from "lucide-react";
import { sortedByTrustDesc, type Seller } from "./data";

/**
 * A real <table>, always sorted by trust score (aria-sort reflects the only order it ever
 * takes). The threshold never reorders rows — it only flips each row's qualify state in
 * place. That is the deliberate difference from a weighted re-rank: this is a hard cut
 * line, not a blended score.
 */
export function Leaderboard({ sellers, threshold }: { sellers: Seller[]; threshold: number }) {
  const ordered = sortedByTrustDesc(sellers);
  const reduceMotion = useReducedMotion();

  return (
    <div className="relative max-h-[248px] overflow-auto rounded-xl border border-zinc-800">
      <table className="w-full min-w-[480px] border-collapse text-left text-sm">
        <caption className="relative sr-only">
          Live seller leaderboard, filtered by the minimum trust score threshold set above.
        </caption>
        <thead className="sticky top-0 z-10">
          <tr className="border-b border-zinc-800 bg-[#17171d]">
            <th scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase text-zinc-400" style={{ letterSpacing: "0.08em" }}>
              Seller
            </th>
            <th
              scope="col"
              aria-sort="descending"
              className="px-4 py-3 text-left text-xs font-semibold uppercase text-zinc-400"
              style={{ letterSpacing: "0.08em" }}
            >
              Trust score
            </th>
            <th scope="col" className="hidden px-4 py-3 text-left text-xs font-semibold uppercase text-zinc-400 sm:table-cell" style={{ letterSpacing: "0.08em" }}>
              Deals closed
            </th>
            <th scope="col" className="px-4 py-3 text-left text-xs font-semibold uppercase text-zinc-400" style={{ letterSpacing: "0.08em" }}>
              Status
            </th>
          </tr>
        </thead>
        <tbody>
          {ordered.map((seller) => {
            const qualifies = seller.trust >= threshold;
            return (
              <tr
                key={seller.id}
                className={`border-b border-zinc-800/60 last:border-0 transition-colors duration-300 ${
                  qualifies ? "bg-transparent" : "bg-white/[0.015]"
                }`}
              >
                <th
                  scope="row"
                  className={`px-4 py-3 text-left font-normal transition-colors duration-300 ${
                    qualifies ? "text-white" : "text-zinc-400 line-through decoration-zinc-600"
                  }`}
                >
                  {seller.name}
                </th>
                <td className={`px-4 py-3 tabular-nums font-normal ${qualifies ? "text-zinc-200" : "text-zinc-400"}`}>
                  {seller.trust}
                </td>
                <td className={`hidden px-4 py-3 tabular-nums font-normal sm:table-cell ${qualifies ? "text-zinc-300" : "text-zinc-400"}`}>
                  {seller.deals}
                </td>
                <td className="px-4 py-3">
                  <AnimatePresence mode="wait" initial={false}>
                    {qualifies ? (
                      <motion.span
                        key="clears"
                        className="inline-flex items-center gap-1.5 whitespace-nowrap font-semibold text-amber-400"
                        initial={reduceMotion ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={reduceMotion ? { opacity: 0 } : { opacity: 0 }}
                        transition={{ duration: reduceMotion ? 0 : 0.2 }}
                      >
                        <CheckCircle2 size={15} aria-hidden="true" />
                        Clears floor
                      </motion.span>
                    ) : (
                      <motion.span
                        key="below"
                        className="inline-flex items-center gap-1.5 whitespace-nowrap font-semibold text-zinc-400"
                        initial={reduceMotion ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={reduceMotion ? { opacity: 0 } : { opacity: 0 }}
                        transition={{ duration: reduceMotion ? 0 : 0.2 }}
                      >
                        <XCircle size={15} aria-hidden="true" className="text-zinc-500" />
                        Below floor
                      </motion.span>
                    )}
                  </AnimatePresence>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
