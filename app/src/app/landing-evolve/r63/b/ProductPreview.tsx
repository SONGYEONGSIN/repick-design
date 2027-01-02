"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BadgeCheck, ChevronDown, ShieldCheck, Sparkles, TrendingDown } from "lucide-react";
import { COLOR } from "./theme";
import { PREVIEW_LISTINGS, discountPct, formatUSD, type PreviewListing } from "./data";

/**
 * Three fixed example listings, independent of the hero's live filter state.
 * Each card surfaces all four required proof elements — AI-match reasoning,
 * condition grade, seller verification, and the before/after discount — with
 * four DIFFERENT shapes (a disclosure rectangle, a square grade chip, a
 * rounded verification pill, and an inline price row), never as an overlay
 * on a photo. No photo is used at all here, by design, so there is nothing
 * for a badge to ever collide with.
 */
export function ProductPreview() {
  return (
    <section
      id="product-preview"
      className="px-4 py-14 sm:px-6 lg:px-10 lg:py-20"
      aria-labelledby="preview-heading"
    >
      <div className="mx-auto max-w-6xl">
        <p className="text-[11px] font-semibold" style={{ color: COLOR.muted, letterSpacing: "0.28em" }}>
          THREE EXAMPLES, INSPECTED
        </p>
        <h2
          id="preview-heading"
          className="mt-2 text-2xl font-extrabold lg:text-3xl"
          style={{ fontFamily: "var(--font-display-mono)", color: COLOR.ink, letterSpacing: "-0.01em" }}
        >
          What the AI actually checks
        </h2>
        <p className="mt-3 max-w-[430px] text-sm leading-relaxed sm:max-w-[493px] sm:text-base" style={{ color: COLOR.fgSoft }}>
          Every listing gets the same four-part read: a match reason, a condition grade, a seller check,
          and the discount it earns.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-5">
          {PREVIEW_LISTINGS.map((listing) => (
            <PreviewCard key={listing.id} listing={listing} />
          ))}
        </div>
      </div>
    </section>
  );
}

function PreviewCard({ listing }: { listing: PreviewListing }) {
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const pct = discountPct(listing);
  const panelId = `${listing.id}-reasoning`;

  return (
    <div
      className="flex min-w-0 flex-col gap-3 rounded-xl p-4"
      style={{ backgroundColor: COLOR.bg, border: `1px solid ${COLOR.border}` }}
    >
      <div className="min-w-0">
        <h3 className="truncate text-sm font-semibold" style={{ color: COLOR.ink }}>
          {listing.title}
        </h3>
        <p className="truncate text-xs" style={{ color: COLOR.muted }}>
          {listing.subtitle}
        </p>
      </div>

      {/* AI-match reasoning: a disclosure, shaped like a bordered rectangle, not a pill */}
      <div className="min-w-0 rounded-lg" style={{ border: `1px solid ${COLOR.border}` }}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={() => setOpen((v) => !v)}
          className="flex w-full min-w-0 items-center justify-between gap-2 px-3 py-2 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ outlineColor: COLOR.accentStrong }}
        >
          <span className="flex min-w-0 items-center gap-1.5">
            <Sparkles size={13} aria-hidden="true" style={{ color: COLOR.accentStrong }} />
            <span className="min-w-0 truncate text-xs font-semibold" style={{ color: COLOR.fgSoft }}>
              {listing.matchReasonShort}
            </span>
          </span>
          <motion.span
            aria-hidden="true"
            animate={{ rotate: open ? 180 : 0 }}
            transition={reduceMotion ? { duration: 0 } : { duration: 0.2 }}
            className="shrink-0"
          >
            <ChevronDown size={14} style={{ color: COLOR.muted }} />
          </motion.span>
        </button>
        <div
          id={panelId}
          hidden={!open}
          className="px-3 pb-3 text-xs leading-relaxed"
          style={{ color: COLOR.fgSoft }}
        >
          {listing.matchReasonFull}
        </div>
      </div>

      <div className="flex min-w-0 flex-wrap items-center gap-2">
        {/* condition grade: a square-ish chip */}
        <span
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold tabular-nums"
          style={{ backgroundColor: COLOR.surfaceAlt, color: COLOR.fgSoft }}
        >
          <BadgeCheck size={12} aria-hidden="true" style={{ color: COLOR.accentStrong }} />
          {listing.grade}
        </span>
        {/* seller verification: a rounded pill */}
        <span
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold"
          style={{ border: `1px solid ${COLOR.borderStrong}`, color: COLOR.fgSoft }}
        >
          <ShieldCheck size={12} aria-hidden="true" style={{ color: COLOR.accentStrong }} />
          {listing.verifiedLabel}
        </span>
      </div>

      {/* before/after discount: an inline price row, not a chip at all */}
      <div className="flex min-w-0 items-baseline justify-between gap-2 pt-1" style={{ borderTop: `1px solid ${COLOR.border}` }}>
        <div className="flex items-baseline gap-1.5 tabular-nums pt-2">
          <span className="text-base font-extrabold" style={{ color: COLOR.ink }}>
            {formatUSD(listing.priceAfter)}
          </span>
          <span className="text-xs line-through" style={{ color: COLOR.muted }}>
            {formatUSD(listing.priceBefore)}
          </span>
        </div>
        <span
          className="flex items-center gap-1 pt-2 text-xs font-semibold tabular-nums"
          style={{ color: COLOR.accentStrong }}
        >
          <TrendingDown size={13} aria-hidden="true" />
          -{pct}%
        </span>
      </div>
    </div>
  );
}
