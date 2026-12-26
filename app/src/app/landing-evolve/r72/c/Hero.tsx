"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Stepper } from "./Stepper";
import type { LedgerResult } from "./data";
import { formatMoney, discountPercent, describeNet } from "./data";
import {
  ACCENT_TEXT,
  ACCENT_FILL,
  ON_ACCENT_FILL_TEXT,
  EYEBROW,
  SUBHEAD_WIDTH,
  FOCUS_RING,
  BORDER_CLASS,
  SURFACE_CLASS,
} from "./tokens";

interface HeroProps {
  tradeInCount: number;
  buyCount: number;
  onTradeInChange: (next: number) => void;
  onBuyChange: (next: number) => void;
  ledger: LedgerResult;
}

export function Hero({ tradeInCount, buyCount, onTradeInChange, onBuyChange, ledger }: HeroProps) {
  const prefersReducedMotion = useReducedMotion();
  const net = describeNet(ledger.netTotal);
  const isLedgerEmpty = ledger.tradeInItems.length === 0 && ledger.buyItems.length === 0;

  return (
    <section
      id="hero-ledger"
      className="relative overflow-hidden bg-[#0B0B0F] px-4 pb-10 pt-8 sm:px-8 sm:pb-24 sm:pt-20 lg:px-14 lg:pb-28 lg:pt-24"
    >
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-start lg:gap-10">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="min-w-0"
        >
          <p className={`${EYEBROW} ${ACCENT_TEXT}`}>Running ledger</p>
          <h1
            className="mt-3 text-[clamp(1.9rem,6vw,3.6rem)] font-bold leading-[1.05] tracking-[-0.02em] text-white sm:mt-4"
            style={{ fontFamily: "var(--font-display-grotesk)" }}
          >
            Your closet pays for what you pick next.
          </h1>
          <p className={`mt-3 text-[15px] leading-[1.5] text-[#A1A1AA] sm:mt-5 sm:text-[16px] sm:leading-[1.6] ${SUBHEAD_WIDTH}`}>
            Count what you&apos;re sending back and what you&apos;re taking home. The line below updates with every tap.
          </p>
          <a
            href="#ledger-math"
            className={`mt-4 inline-flex items-center justify-center rounded-full ${ACCENT_FILL} px-6 py-2.5 text-[14px] font-semibold ${ON_ACCENT_FILL_TEXT} sm:mt-7 sm:py-3 ${FOCUS_RING}`}
          >
            See the full math
          </a>

          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:mt-9 sm:grid-cols-2 sm:gap-3">
            <Stepper
              id="trade-in-stepper"
              label="How many items are you trading in?"
              value={tradeInCount}
              onChange={onTradeInChange}
            />
            <Stepper
              id="buy-stepper"
              label="How many are you buying from repick?"
              value={buyCount}
              onChange={onBuyChange}
            />
          </div>
        </motion.div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut", delay: 0.1 }}
          className={`min-w-0 rounded-3xl border ${BORDER_CLASS} ${SURFACE_CLASS} p-4 sm:p-6`}
        >
          <h2 className="text-[12px] font-semibold uppercase tracking-[0.12em] text-white sm:text-[13px]">Live ledger</h2>

          {/* Mobile stacked fallback -- no squeezed table under 640px */}
          <div className="mt-3 space-y-2.5 sm:hidden">
            {ledger.tradeInItems.map((item) => (
              <div key={item.id} className={`min-w-0 rounded-xl border ${BORDER_CLASS} p-2.5`}>
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#A1A1AA]">
                  <span>Trade-in</span>
                  <span className="text-white">{item.grade}</span>
                </div>
                <p className="mt-0.5 flex min-w-0 items-baseline justify-between gap-2 text-[13px]">
                  <span className="min-w-0 truncate font-semibold text-white">{item.name}</span>
                  <span className={`shrink-0 text-[15px] font-bold tabular-nums ${ACCENT_TEXT}`}>+{formatMoney(item.payout)}</span>
                </p>
              </div>
            ))}
            {ledger.buyItems.map((item) => (
              <div key={item.id} className={`min-w-0 rounded-xl border ${BORDER_CLASS} p-2.5`}>
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#A1A1AA]">
                  <span>Buying</span>
                  <span className="text-white">{item.match}% match</span>
                  <span className="text-white">{item.grade}</span>
                  <span className="text-white">{discountPercent(item.price, item.retail)}% off</span>
                </div>
                <p className="mt-0.5 flex min-w-0 items-baseline justify-between gap-2 text-[13px]">
                  <span className="min-w-0 truncate font-semibold text-white">{item.name}</span>
                  <span className="shrink-0 text-[15px] font-bold tabular-nums text-white">-{formatMoney(item.price)}</span>
                </p>
              </div>
            ))}
            {isLedgerEmpty && (
              <p className="text-[13px] text-[#A1A1AA]">Tap + on either counter to start your ledger.</p>
            )}
          </div>

          {/* Tablet / desktop table */}
          <div className="mt-4 hidden sm:block">
            <table className="w-full table-fixed border-collapse text-[13px]">
              <caption className="sr-only">Live trade-in and purchase ledger</caption>
              <colgroup>
                <col style={{ width: "18%" }} />
                <col style={{ width: "36%" }} />
                <col style={{ width: "22%" }} />
                <col style={{ width: "24%" }} />
              </colgroup>
              <thead>
                <tr className="text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
                  <th scope="col" className="pb-2 pr-2">
                    Role
                  </th>
                  <th scope="col" className="pb-2 pr-2">
                    Item
                  </th>
                  <th scope="col" className="pb-2 pr-2">
                    Grade / match
                  </th>
                  <th scope="col" className="pb-2 text-right">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody>
                {ledger.tradeInItems.map((item) => (
                  <tr key={item.id} className={`border-t ${BORDER_CLASS}`}>
                    <td className="py-2 pr-2 text-[#A1A1AA]">Trade-in</td>
                    <td className="truncate py-2 pr-2 text-white">{item.name}</td>
                    <td className="truncate py-2 pr-2 text-[#A1A1AA]">{item.grade}</td>
                    <td className={`py-2 text-right font-semibold tabular-nums ${ACCENT_TEXT}`}>
                      +{formatMoney(item.payout)}
                    </td>
                  </tr>
                ))}
                {ledger.buyItems.map((item) => (
                  <tr key={item.id} className={`border-t ${BORDER_CLASS}`}>
                    <td className="py-2 pr-2 text-[#A1A1AA]">Buying</td>
                    <td className="truncate py-2 pr-2 text-white">{item.name}</td>
                    <td className="truncate py-2 pr-2 text-[#A1A1AA]">
                      {item.match}% · {item.grade}
                    </td>
                    <td className="py-2 text-right font-semibold tabular-nums text-white">
                      -{formatMoney(item.price)}
                    </td>
                  </tr>
                ))}
                {isLedgerEmpty && (
                  <tr>
                    <td colSpan={4} className="py-3 text-[#A1A1AA]">
                      Tap + on either counter to start your ledger.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className={`mt-3 flex items-center justify-between gap-3 rounded-xl border ${BORDER_CLASS} px-3.5 py-2.5 sm:mt-4 sm:px-4 sm:py-3`}>
            <span className="min-w-0 truncate text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA] sm:text-[12px]">
              {net.label}
            </span>
            <span
              className={`shrink-0 text-[18px] font-bold tabular-nums sm:text-[20px] ${net.tone === "debit" ? "text-white" : ACCENT_TEXT}`}
            >
              {net.amount}
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
