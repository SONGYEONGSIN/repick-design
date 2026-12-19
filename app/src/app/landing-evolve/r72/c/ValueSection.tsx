"use client";

import { useState } from "react";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import type { LedgerResult } from "./data";
import { formatMoney, describeNet } from "./data";
import { ACCENT_TEXT, EYEBROW, FOCUS_RING, BORDER_CLASS, SURFACE_CLASS, PROSE_WIDTH } from "./tokens";

interface ValueSectionProps {
  ledger: LedgerResult;
}

export function ValueSection({ ledger }: ValueSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const [showBreakdown, setShowBreakdown] = useState(false);
  const net = describeNet(ledger.netTotal);
  const isLedgerEmpty = ledger.tradeInItems.length === 0 && ledger.buyItems.length === 0;

  return (
    <section id="ledger-math" className="bg-[#0B0B0F] px-4 py-16 sm:px-8 sm:py-24 lg:px-14 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className={PROSE_WIDTH}
        >
          <p className={`${EYEBROW} ${ACCENT_TEXT}`}>The number underneath</p>
          <h2
            className="mt-4 text-[clamp(1.7rem,4vw,2.6rem)] font-bold leading-[1.1] tracking-[-0.02em] text-white"
            style={{ fontFamily: "var(--font-display-grotesk)" }}
          >
            Every count you set rewrites this line.
          </h2>
        </motion.div>

        <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.4 }}
            className={`min-w-0 rounded-2xl border ${BORDER_CLASS} ${SURFACE_CLASS} p-6`}
          >
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">Trading in</p>
            <p className="mt-3 text-[32px] font-bold tabular-nums text-white">{ledger.tradeInCount}</p>
            <p className="mt-1 text-[14px] text-[#A1A1AA]">
              items, worth <span className={`font-semibold tabular-nums ${ACCENT_TEXT}`}>{formatMoney(ledger.totalPayout)}</span> in
              payout
            </p>
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.4, delay: prefersReducedMotion ? 0 : 0.1 }}
            className={`min-w-0 rounded-2xl border ${BORDER_CLASS} ${SURFACE_CLASS} p-6`}
          >
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">Buying</p>
            <p className="mt-3 text-[32px] font-bold tabular-nums text-white">{ledger.buyCount}</p>
            <p className="mt-1 text-[14px] text-[#A1A1AA]">
              <span className="font-semibold tabular-nums text-white">{formatMoney(ledger.totalCost)}</span> total, saving{" "}
              <span className={`font-semibold tabular-nums ${ACCENT_TEXT}`}>{formatMoney(ledger.totalSavings)}</span> off retail
            </p>
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.4, delay: prefersReducedMotion ? 0 : 0.2 }}
            className={`min-w-0 rounded-2xl border ${BORDER_CLASS} bg-[#15151B] p-6`}
          >
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">{net.label}</p>
            <p
              className={`mt-3 text-[32px] font-bold tabular-nums ${net.tone === "debit" ? "text-white" : ACCENT_TEXT}`}
            >
              {net.amount}
            </p>
            <p className="mt-1 text-[14px] text-[#A1A1AA]">Carried straight through to checkout below.</p>
          </motion.div>
        </div>

        <button
          type="button"
          aria-expanded={showBreakdown}
          aria-controls="ledger-breakdown"
          onClick={() => setShowBreakdown((prev) => !prev)}
          className={`mt-8 rounded text-[13px] font-semibold ${ACCENT_TEXT} ${FOCUS_RING}`}
        >
          {showBreakdown ? "Hide the line items" : "Show the full line-item math"}
        </button>

        <AnimatePresence initial={false}>
          {showBreakdown && (
            <motion.div
              id="ledger-breakdown"
              initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {ledger.tradeInItems.map((item) => (
                  <li
                    key={item.id}
                    className={`flex min-w-0 items-center justify-between gap-3 rounded-lg border ${BORDER_CLASS} px-3 py-2 text-[13px]`}
                  >
                    <span className="min-w-0 truncate text-[#A1A1AA]">
                      {item.name} · {item.grade}
                    </span>
                    <span className={`shrink-0 font-semibold tabular-nums ${ACCENT_TEXT}`}>+{formatMoney(item.payout)}</span>
                  </li>
                ))}
                {ledger.buyItems.map((item) => (
                  <li
                    key={item.id}
                    className={`flex min-w-0 items-center justify-between gap-3 rounded-lg border ${BORDER_CLASS} px-3 py-2 text-[13px]`}
                  >
                    <span className="min-w-0 truncate text-[#A1A1AA]">
                      {item.name} · {item.match}% match
                    </span>
                    <span className="shrink-0 font-semibold tabular-nums text-white">-{formatMoney(item.price)}</span>
                  </li>
                ))}
                {isLedgerEmpty && (
                  <li className="text-[13px] text-[#A1A1AA]">Your ledger is empty — set either counter above zero.</li>
                )}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
