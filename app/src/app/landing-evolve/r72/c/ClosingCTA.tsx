"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { LedgerResult } from "./data";
import { describeNet } from "./data";
import { ACCENT_TEXT, ACCENT_FILL, ON_ACCENT_FILL_TEXT, EYEBROW, FOCUS_RING } from "./tokens";

interface ClosingCTAProps {
  ledger: LedgerResult;
}

export function ClosingCTA({ ledger }: ClosingCTAProps) {
  const prefersReducedMotion = useReducedMotion();
  const net = describeNet(ledger.netTotal);

  return (
    <section id="closing-cta" className="border-t border-[#28282F] bg-[#0B0B0F] px-4 py-16 sm:px-8 sm:py-24 lg:px-14 lg:py-28">
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-3xl text-center"
      >
        <p className={`${EYEBROW} ${ACCENT_TEXT}`}>Where your ledger lands</p>
        <h2
          className="mt-4 text-[clamp(1.8rem,5vw,3rem)] font-bold leading-[1.08] tracking-[-0.02em] tabular-nums text-white"
          style={{ fontFamily: "var(--font-display-grotesk)" }}
        >
          Lock in {ledger.tradeInCount} out, {ledger.buyCount} in.
        </h2>

        <p className="mt-6 text-[14px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">{net.label}</p>
        <p
          className={`mt-2 text-[clamp(2.4rem,8vw,4rem)] font-bold leading-none tabular-nums ${
            net.tone === "debit" ? "text-white" : ACCENT_TEXT
          }`}
        >
          {net.amount}
        </p>

        <a
          href="#hero-ledger"
          className={`mt-9 inline-flex items-center justify-center rounded-full ${ACCENT_FILL} px-8 py-3.5 text-[14px] font-semibold ${ON_ACCENT_FILL_TEXT} ${FOCUS_RING}`}
        >
          Start this trade
        </a>
        <p className="mt-4 text-[13px] text-[#A1A1AA]">Adjust either counter any time before you check out.</p>
      </motion.div>
    </section>
  );
}
