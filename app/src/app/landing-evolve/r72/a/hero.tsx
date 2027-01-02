"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { discountPct, HERO_IMAGE, HERO_PICK } from "./data";
import { BTN_PRIMARY, CHIP, CHIP_ACCENT, EYEBROW, FOCUS } from "./ui";
import { useReducedMotionSafe } from "./use-reduced-motion-safe";

function VerifiedMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="h-3.5 w-3.5 shrink-0 fill-current">
      <path d="M10 1.5 12.4 3.6 15.5 3.2 16.1 6.3 18.6 8.2 17 11l1.6 2.8-2.5 1.9-.6 3.1-3.1-.4L10 20.5 7.6 18.4 4.5 18.8l-.6-3.1-2.5-1.9L2.9 11 1.4 8.2l2.5-1.9.6-3.1 3.1.4L10 1.5Zm-1 11.1 4.6-4.6-1.1-1.1-3.5 3.5-1.6-1.6-1.1 1.1 2.7 2.7Z" />
    </svg>
  );
}

export function Hero() {
  const reduced = useReducedMotionSafe();
  const discount = discountPct(HERO_PICK);

  const content = (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
      <div className="min-w-0 lg:col-span-7">
        <p className={EYEBROW}>Repick Optics</p>
        <h1
          className="mt-5 font-extrabold tracking-[-0.02em] text-zinc-50"
          style={{ fontSize: "clamp(2.75rem, 2rem + 4vw, 5.5rem)", lineHeight: 0.98 }}
        >
          Spend the same $2,000, assembled a dozen different ways.
        </h1>
        <p className="mt-6 max-w-[30rem] text-base font-normal leading-[1.6] text-zinc-400">
          Every body, lens, and accessory below passed a condition check before resale. Split
          one fixed budget across the three and watch which graded listings actually fit.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <a href="#allocate" className={BTN_PRIMARY}>
            Open the budget bar
          </a>
          <a
            href="#picks"
            className={`rounded-sm text-sm font-bold text-zinc-300 underline decoration-zinc-700 underline-offset-4 hover:text-zinc-100 ${FOCUS}`}
          >
            See graded picks
          </a>
        </div>
      </div>

      <div className="min-w-0 lg:col-span-5">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-zinc-900">
          <Image
            src={HERO_IMAGE}
            alt={`${HERO_PICK.title}, the featured verified listing`}
            fill
            sizes="(max-width: 1024px) 90vw, 480px"
            className="object-cover"
            preload
          />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className={CHIP}>
            <span className="tabular-nums">{HERO_PICK.matchPct}%</span> match
          </span>
          <span className={CHIP}>Grade A</span>
          <span className={CHIP_ACCENT}>
            <VerifiedMark />
            Verified
          </span>
          <span className={CHIP}>
            <span className="tabular-nums">{discount}%</span> off
          </span>
        </div>
      </div>
    </div>
  );

  if (reduced) {
    return (
      <section className="px-6 pb-20 pt-28 sm:px-10 sm:pb-28 sm:pt-36">
        <div className="mx-auto max-w-6xl">{content}</div>
      </section>
    );
  }

  return (
    <section className="px-6 pb-20 pt-28 sm:px-10 sm:pb-28 sm:pt-36">
      <motion.div
        className="fm-reveal mx-auto max-w-6xl"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        {content}
      </motion.div>
    </section>
  );
}
