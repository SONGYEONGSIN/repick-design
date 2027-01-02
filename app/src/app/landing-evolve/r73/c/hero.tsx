"use client";

import { ArrowRight, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { discountPct, formatCurrency, getListing, HERO_IDS } from "./data";
import { BTN_PRIMARY, CHIP, CHIP_ACCENT, EYEBROW, PROSE } from "./ui";
import { usePrefersReducedMotion } from "./use-reduced-motion";

function ProofCard({ id }: { id: string }) {
  const listing = getListing(id);
  const discount = discountPct(listing);

  return (
    <div className="min-w-0 rounded-xl border border-zinc-800 bg-[#111116] p-3.5">
      <p className="truncate text-[13px] font-semibold text-zinc-50">{listing.title}</p>
      <div className="mt-1.5 flex items-baseline gap-1.5">
        <span className="tabular-nums text-lg font-extrabold text-white">
          {formatCurrency(listing.price)}
        </span>
        <span className="tabular-nums text-[11px] font-normal text-zinc-400 line-through">
          {formatCurrency(listing.retail)}
        </span>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <span className={CHIP}>
          <span className="tabular-nums">{listing.matchPct}%</span> match
        </span>
        <span className={CHIP}>{listing.grade}</span>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <span className={CHIP_ACCENT}>
          <ShieldCheck aria-hidden="true" className="h-3 w-3" />
          Verified
        </span>
        <span className="tabular-nums text-[11px] font-semibold text-[#38BDF8]">
          {discount}% off retail
        </span>
      </div>
    </div>
  );
}

export function Hero() {
  const reduced = usePrefersReducedMotion();

  const body = (
    <div className="grid grid-cols-1 gap-9 lg:grid-cols-12 lg:items-center">
      <div className="min-w-0 lg:col-span-7">
        <p className={EYEBROW}>Live spec comparison</p>
        <h1 className="mt-5 text-zinc-50">
          <span
            className="block lg:hidden"
            style={{
              fontFamily: "var(--font-display-grotesk)",
              fontWeight: 800,
              letterSpacing: "-0.02em",
              fontSize: "2rem",
              lineHeight: 1.1,
            }}
          >
            Check a few boxes.
            <br />
            Watch the winner change.
          </span>
          <span
            className="hidden lg:block"
            style={{
              fontFamily: "var(--font-display-grotesk)",
              fontWeight: 800,
              letterSpacing: "-0.02em",
              fontSize: "clamp(3rem, 2.4vw + 2.1rem, 5rem)",
              lineHeight: 0.98,
            }}
          >
            Check a few boxes.
            <br />
            Watch the winner change.
          </span>
        </h1>
        <p className={`mt-5 ${PROSE}`}>
          Five graded e-bikes, scored and verified by Repick. Check up to four and watch the
          value score answer live.
        </p>
        <div className="mt-7">
          <a href="#compare" className={BTN_PRIMARY}>
            Start comparing
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </a>
        </div>
      </div>

      <div className="min-w-0 lg:col-span-5">
        <p className="mb-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-400">
          Fig. 01 — two of five, checked and graded
        </p>
        <div className="grid grid-cols-2 gap-3">
          {HERO_IDS.map((id) => (
            <ProofCard key={id} id={id} />
          ))}
        </div>
      </div>
    </div>
  );

  if (reduced) {
    return (
      <section className="px-5 pb-12 pt-10 sm:px-8 sm:pb-16 sm:pt-16 lg:px-12 lg:pb-24 lg:pt-28">
        <div className="mx-auto max-w-6xl">{body}</div>
      </section>
    );
  }

  return (
    <section className="px-5 pb-12 pt-10 sm:px-8 sm:pb-16 sm:pt-16 lg:px-12 lg:pb-24 lg:pt-28">
      <motion.div
        className="fm-reveal mx-auto max-w-6xl"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
      >
        {body}
      </motion.div>
    </section>
  );
}
