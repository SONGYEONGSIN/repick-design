"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BadgeCheck, ChevronDown, ShieldCheck, Sparkles, TrendingDown } from "lucide-react";
import { CATALOG, discountPct, formatUSD, type CatalogListing } from "./data";
import { COLOR } from "./theme";

function ProofBadge({
  icon: Icon,
  label,
  tone = "neutral",
}: {
  icon: typeof Sparkles;
  label: string;
  tone?: "neutral" | "accent";
}) {
  const isAccent = tone === "accent";
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] tabular-nums"
      style={{
        backgroundColor: isAccent ? COLOR.accent : "transparent",
        border: `1px solid ${isAccent ? COLOR.accent : COLOR.borderStrong}`,
        color: isAccent ? COLOR.inkOnAccent : COLOR.fgSoft,
        fontWeight: 600,
      }}
    >
      <Icon size={12} aria-hidden="true" style={{ color: isAccent ? COLOR.inkOnAccent : COLOR.accentText }} />
      {label}
    </span>
  );
}

/**
 * Scroll-triggered discount reveal — the section's dedicated "scroll trigger" interaction. The
 * fill is a real readout (its final width IS `priceAfter/priceBefore`, the same fraction the
 * discount badge states in text), not decoration: it only animates `transform: scaleX()` from 0
 * to that fraction once the card scrolls into view (`whileInView`, `viewport={{ once: true }}`),
 * and `MotionConfig reducedMotion="user"` collapses that to an instant final state for anyone
 * who prefers reduced motion. Text above states the same before/after numbers, so colour is
 * never the sole signal of the discount.
 */
function DiscountSpark({ listing }: { listing: CatalogListing }) {
  const payFraction = listing.priceAfter / listing.priceBefore;
  return (
    <div className="min-w-0">
      <div className="flex min-w-0 items-baseline justify-between gap-2 text-[11px] tabular-nums" style={{ color: COLOR.muted }}>
        <span className="line-through">{formatUSD(listing.priceBefore)}</span>
        <span style={{ color: COLOR.ink, fontWeight: 600 }}>{formatUSD(listing.priceAfter)}</span>
      </div>
      <div
        className="relative mt-1 h-2 w-full min-w-0 overflow-hidden rounded-full"
        style={{ backgroundColor: COLOR.surfaceAlt, border: `1px solid ${COLOR.border}` }}
        role="img"
        aria-label={`Priced at ${formatUSD(listing.priceAfter)}, down from ${formatUSD(listing.priceBefore)} — ${discountPct(listing)} percent off.`}
      >
        <motion.div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ backgroundColor: COLOR.accent, transformOrigin: "0% 50%" }}
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: Number(payFraction.toFixed(2)) }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}

function ListingCard({ listing }: { listing: CatalogListing }) {
  const Icon = listing.icon;
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <li className="min-w-0 rounded-xl p-3" style={{ backgroundColor: COLOR.surface, border: `1px solid ${COLOR.border}` }}>
      <div className="flex min-w-0 gap-3">
        <div
          className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg"
          style={{ backgroundColor: COLOR.surfaceAlt, aspectRatio: "1 / 1" }}
        >
          <Icon size={26} aria-hidden="true" style={{ color: COLOR.accentText }} />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm" style={{ color: COLOR.ink, fontWeight: 600 }}>
            {listing.title}
          </h3>
          <p className="truncate text-[11px]" style={{ color: COLOR.muted }}>
            {listing.subtitle}
          </p>
        </div>
      </div>

      {/* badges row: never overlaid on art, always a plain row below it */}
      <div className="mt-3 flex min-w-0 flex-wrap items-center gap-1.5">
        <ProofBadge icon={Sparkles} label={`${listing.matchPct}% match`} />
        <ProofBadge icon={BadgeCheck} label={listing.grade} />
        <ProofBadge icon={ShieldCheck} label={listing.verifiedLabel} />
        <ProofBadge icon={TrendingDown} label={`-${discountPct(listing)}%`} tone="accent" />
      </div>

      <div className="mt-3">
        <DiscountSpark listing={listing} />
      </div>

      {/* product-preview interaction: the AI match-reasoning disclosure */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        className="mt-3 flex min-h-[28px] w-full min-w-0 items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[11px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        style={{ backgroundColor: COLOR.surfaceAlt, color: COLOR.fgSoft, outlineColor: COLOR.accentText }}
      >
        Why this match
        <ChevronDown
          size={14}
          aria-hidden="true"
          className="shrink-0 transition-transform motion-reduce:transition-none"
          style={{ color: COLOR.accentText, transform: open ? "rotate(180deg)" : "rotate(0deg)" }}
        />
      </button>
      {/* Conditionally rendered (not height-animated, per the transform/opacity-only rule): the
          panel only exists in the DOM while `open`, and only its opacity + a small y-transform
          animate in and out. The instant layout step this causes is the mount/unmount itself,
          not an animated property. */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.p
            id={panelId}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="px-2 pt-2 text-[12px] leading-relaxed"
            style={{ color: COLOR.fgSoft }}
          >
            {listing.matchReason}
          </motion.p>
        )}
      </AnimatePresence>
    </li>
  );
}

/**
 * Section 2 — product preview. Three fixed example listings, independent of the hero's bundle
 * builder, each carrying all four required proof elements (match %, condition grade, seller
 * verification, before/after discount) as a plain row below the art, never an overlay on it.
 */
export function ProductPreview() {
  return (
    <section
      id="catalog"
      className="px-4 py-14 sm:px-6 lg:px-10 lg:py-20"
      style={{ backgroundColor: COLOR.bg, borderTop: `1px solid ${COLOR.border}` }}
      aria-labelledby="catalog-heading"
    >
      <div className="mx-auto max-w-6xl">
        <p className="text-[11px]" style={{ color: COLOR.muted, letterSpacing: "0.28em", fontWeight: 600 }}>
          VERIFIED, SEPARATE FROM YOUR BUNDLE
        </p>
        <h2
          id="catalog-heading"
          className="mt-2 text-2xl lg:text-3xl"
          style={{ fontFamily: "var(--font-display-grotesk)", color: COLOR.ink, fontWeight: 800, letterSpacing: "-0.02em" }}
        >
          More of today&apos;s matched listings
        </h2>

        <ul className="mt-8 grid min-w-0 list-none grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATALOG.map((listing) => (
            <ListingCard key={listing.id} listing={listing} />
          ))}
        </ul>
      </div>
    </section>
  );
}
