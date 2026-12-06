"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, ChevronDown, ShieldCheck, Sparkles, TrendingDown } from "lucide-react";
import { COLOR } from "./theme";
import { CATALOG_LISTINGS, discountPct, formatUSD, type CatalogListing } from "./data";

/**
 * One catalog card. The four required proof elements are deliberately NOT four uniform pills:
 * the reasoning tag is a wide labelled chip, the grade is bare icon+text (no container), the
 * verification line is a plain row, and only the discount is an actual pill. None of the four
 * sit on top of the photo — they render as a column underneath it.
 */
function CatalogCard({ listing, index }: { listing: CatalogListing; index: number }) {
  const [open, setOpen] = useState(false);
  const pct = discountPct(listing.priceBefore, listing.priceAfter);
  const panelId = `catalog-reasoning-${listing.id}`;

  return (
    <motion.li
      className="min-w-0 list-none"
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.4, delay: index * 0.06 }}
    >
      <div className="flex min-w-0 flex-col gap-3 rounded-2xl p-3" style={{ backgroundColor: COLOR.surface, border: `1px solid ${COLOR.border}` }}>
        <div className="relative aspect-square w-full overflow-hidden rounded-xl" style={{ backgroundColor: COLOR.surfaceAlt }}>
          <Image src={listing.image} alt={listing.imageAlt} fill sizes="(min-width: 1024px) 320px, 90vw" className="object-cover" />
        </div>

        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold" style={{ color: COLOR.fg }}>
            {listing.title}
          </h3>
          <p className="truncate text-xs" style={{ color: COLOR.muted }}>
            {listing.subtitle}
          </p>
        </div>

        {/* 1. AI-match reasoning tag — wide chip, not a uniform pill */}
        <div className="flex min-w-0 items-start gap-2 rounded-lg px-2.5 py-2" style={{ backgroundColor: COLOR.surfaceAlt }}>
          <Sparkles aria-hidden="true" size={14} className="mt-0.5 shrink-0" style={{ color: COLOR.accentBright }} />
          <p className="min-w-0 text-[12px] leading-snug" style={{ color: COLOR.fgSoft }}>
            {listing.reasoning}
          </p>
        </div>

        {/* 2. condition grade — bare icon + text, no container */}
        <div className="flex items-center gap-1.5">
          <BadgeCheck aria-hidden="true" size={14} style={{ color: COLOR.fg }} />
          <span className="text-[12px] font-semibold tabular-nums" style={{ color: COLOR.fg, letterSpacing: "0.02em" }}>
            {listing.grade}
          </span>
        </div>

        {/* 3. seller verification — plain row */}
        <div className="flex items-center gap-1.5">
          <ShieldCheck aria-hidden="true" size={14} style={{ color: COLOR.accentBright }} />
          <span className="text-[12px]" style={{ color: COLOR.fgSoft }}>
            {listing.verifiedLabel}
          </span>
        </div>

        {/* 4. before/after discount — typography, with the one actual pill for the percent */}
        <div className="flex min-w-0 items-center justify-between gap-2">
          <div className="flex items-baseline gap-1.5 tabular-nums">
            <span className="text-base font-extrabold" style={{ color: COLOR.fg }}>
              {formatUSD(listing.priceAfter)}
            </span>
            <span className="text-xs line-through" style={{ color: COLOR.muted }}>
              {formatUSD(listing.priceBefore)}
            </span>
          </div>
          <span
            className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold tabular-nums"
            style={{ backgroundColor: COLOR.accent, color: COLOR.ink }}
          >
            <TrendingDown aria-hidden="true" size={11} />
            -{pct}%
          </span>
        </div>

        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
          className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[12px] font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ color: COLOR.fgSoft, border: `1px solid ${COLOR.border}`, outlineColor: COLOR.accentBright }}
        >
          Why this match
          <ChevronDown
            aria-hidden="true"
            size={14}
            style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.2s" }}
          />
        </button>
        <AnimatePresence initial={false}>
          {open ? (
            <motion.div
              id={panelId}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="rounded-lg px-2.5 py-2 text-[11px] leading-relaxed"
              style={{ backgroundColor: COLOR.surfaceAlt, color: COLOR.muted }}
            >
              <ul className="flex list-none flex-col gap-1">
                <li>Condition grade set from AI photo inspection, not the seller&apos;s description.</li>
                <li>Verification status checked against repick&apos;s seller history, refreshed daily.</li>
              </ul>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </motion.li>
  );
}

export function ProductPreview() {
  return (
    <section id="catalog" className="px-4 py-14 sm:px-6 lg:px-10 lg:py-20" aria-labelledby="catalog-heading">
      <div className="mx-auto max-w-6xl">
        <p className="text-[11px] font-semibold" style={{ color: COLOR.muted, letterSpacing: "0.28em" }}>
          FIXED EXAMPLES
        </p>
        <h2 id="catalog-heading" className="mt-2 text-2xl font-extrabold lg:text-3xl" style={{ color: COLOR.fg, letterSpacing: "-0.02em" }}>
          Three listings, the same pass rule
        </h2>
        <p className="mt-3 max-w-[27rem] text-sm leading-relaxed sm:text-base" style={{ color: COLOR.fgSoft }}>
          These three are scored by the same inspection rule as the heatmap above — just captured
          as a single snapshot instead of a 30-day history.
        </p>

        <ul className="mt-8 grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATALOG_LISTINGS.map((listing, i) => (
            <CatalogCard key={listing.id} listing={listing} index={i} />
          ))}
        </ul>
      </div>
    </section>
  );
}
