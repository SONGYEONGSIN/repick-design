"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import { BUY_POOL, discountPercent, formatMoney } from "./data";
import {
  ACCENT_TEXT,
  ACCENT_BORDER,
  ACCENT_FILL,
  ON_ACCENT_FILL_TEXT,
  EYEBROW,
  FOCUS_RING,
  BORDER_CLASS,
  SURFACE_CLASS,
  SURFACE_2_CLASS,
} from "./tokens";

export function ProductPreview() {
  const prefersReducedMotion = useReducedMotion();
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <section className="bg-[#0B0B0F] px-4 py-16 sm:px-8 sm:py-24 lg:px-14 lg:py-28">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl"
        >
          <p className={`${EYEBROW} ${ACCENT_TEXT}`}>Ready to bring home</p>
          <h2
            className="mt-4 text-[clamp(1.7rem,4vw,2.6rem)] font-bold leading-[1.1] tracking-[-0.02em] text-white"
            style={{ fontFamily: "var(--font-display-grotesk)" }}
          >
            Six pieces, priced against what they&apos;re actually worth.
          </h2>
        </motion.div>

        <ul className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {BUY_POOL.map((item, index) => {
            const isOpen = openId === item.id;
            const panelId = `reasoning-${item.id}`;

            return (
              <motion.li
                key={item.id}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.4, delay: prefersReducedMotion ? 0 : index * 0.05 }}
                className={`min-w-0 rounded-2xl border ${BORDER_CLASS} ${SURFACE_CLASS} p-4`}
              >
                <div className={`relative aspect-[4/3] w-full overflow-hidden rounded-xl ${SURFACE_2_CLASS}`}>
                  <Image
                    src={item.image}
                    alt={`${item.name}, a secondhand ${item.category.toLowerCase()} listing on repick`}
                    fill
                    sizes="(min-width: 1024px) 320px, (min-width: 640px) 45vw, 90vw"
                    className="object-cover"
                  />
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span
                    className={`rounded-full border ${ACCENT_BORDER} px-2 py-0.5 text-[11px] font-semibold ${ACCENT_TEXT}`}
                  >
                    {item.match}% match
                  </span>
                  <span className={`rounded-full border ${BORDER_CLASS} px-2 py-0.5 text-[11px] font-semibold text-white`}>
                    Grade {item.grade}
                  </span>
                  <span className={`rounded-full border ${BORDER_CLASS} px-2 py-0.5 text-[11px] font-semibold text-white`}>
                    Verified seller
                  </span>
                  <span
                    className={`rounded-full ${ACCENT_FILL} px-2 py-0.5 text-[11px] font-semibold ${ON_ACCENT_FILL_TEXT}`}
                  >
                    {discountPercent(item.price, item.retail)}% off retail
                  </span>
                </div>

                <h3 className="mt-3 truncate text-[15px] font-semibold text-white">{item.name}</h3>
                <p className="mt-1 flex items-baseline gap-2 text-[14px]">
                  <span className="tabular-nums text-[#A1A1AA] line-through">{formatMoney(item.retail)}</span>
                  <span className="font-bold tabular-nums text-white">{formatMoney(item.price)}</span>
                </p>

                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  className={`mt-3 rounded text-[13px] font-semibold ${ACCENT_TEXT} ${FOCUS_RING}`}
                >
                  {isOpen ? "Hide the match reasoning" : "See the match reasoning"}
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.p
                      id={panelId}
                      initial={prefersReducedMotion ? false : { height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={prefersReducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      className="mt-2 overflow-hidden text-[13px] leading-[1.6] text-[#A1A1AA]"
                    >
                      {item.reasoning}
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
