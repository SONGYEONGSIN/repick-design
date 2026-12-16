"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { HubTotals } from "./data";
import { Reveal } from "./reveal";
import { ACCENT, ACCENT_LARGE, EYEBROW, INK, MUTED_TEXT, PROSE_WIDTH_VALUE_INTRO, SURFACE } from "./tokens";

interface ValueSplitProps {
  totals: HubTotals;
}

// Three pillars read the same `HubTotals` object the hero and the closing section read — this
// component never re-derives its own numbers from the selected hub, so a change here can't drift
// from what the rest of the page says.
export function ValueSplit({ totals }: ValueSplitProps) {
  const { hub, totalStock, totalSavings, avgDiscountPct, maxShippingDays } = totals;

  return (
    <section className="px-4 py-24 sm:px-8 sm:py-28 lg:px-14" style={{ backgroundColor: SURFACE }}>
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <p className={EYEBROW} style={{ color: ACCENT }}>
            What moves when you move the pin
          </p>
          <h2 className="mt-2 text-[26px] font-extrabold leading-tight sm:text-[30px]" style={{ color: INK }}>
            Three numbers that are not fixed
          </h2>
          <p className={`mt-3 text-[16px] font-normal leading-[1.6] ${MUTED_TEXT} ${PROSE_WIDTH_VALUE_INTRO}`}>
            Every hub carries its own inventory and its own freight math. These three numbers are
            read straight from {hub.name} — pick a different hub above and they change with it.
          </p>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-10 sm:grid-cols-3 sm:gap-6">
          <Pillar index="01" label="Distance" delay={0}>
            <StatValue hubKey={hub.id}>{`${hub.distanceMiles} mi`}</StatValue>
            <p className={`mt-2 max-w-[280px] text-[14px] font-normal leading-[1.6] ${MUTED_TEXT}`}>
              From {hub.name} to the address on your account — the figure every pickup estimate on
              this page is built from.
            </p>
          </Pillar>

          <Pillar index="02" label="Shipping, if you skip it" delay={0.08}>
            <StatValue hubKey={hub.id}>{`${maxShippingDays}-day worst case`}</StatValue>
            <p className={`mt-2 max-w-[280px] text-[14px] font-normal leading-[1.6] ${MUTED_TEXT}`}>
              That&apos;s the slowest of the four pieces below if {hub.name} ships them. Pick up
              in person and it&apos;s zero.
            </p>
          </Pillar>

          <Pillar index="03" label="What local pickup is worth" delay={0.16}>
            <StatValue hubKey={hub.id}>{`${avgDiscountPct}% avg · $${totalSavings}`}</StatValue>
            <p className={`mt-2 max-w-[280px] text-[14px] font-normal leading-[1.6] ${MUTED_TEXT}`}>
              Across all four pieces, {totalStock} verified units are on the floor at {hub.name}
              {" "}right now, ready for pickup at that discount instead of a freight quote.
            </p>
          </Pillar>
        </div>
      </div>
    </section>
  );
}

function Pillar({ index, label, delay, children }: { index: string; label: string; delay: number; children: ReactNode }) {
  return (
    <Reveal delay={delay} className="relative">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-6 left-0 select-none text-[76px] font-extrabold leading-none tracking-[-0.04em] text-zinc-500 sm:text-[88px]"
      >
        {index}
      </span>
      <div className="relative pt-14">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500">{label}</p>
        {children}
      </div>
    </Reveal>
  );
}

function StatValue({ hubKey, children }: { hubKey: string; children: string }) {
  const reduce = useReducedMotion();
  return (
    <div className="mt-1.5 overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.p
          key={hubKey + children}
          initial={reduce ? undefined : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -10 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="text-[26px] font-extrabold leading-tight sm:text-[30px]"
          style={{ color: ACCENT_LARGE }}
        >
          {children}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}
