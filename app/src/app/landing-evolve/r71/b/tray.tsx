"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Layers, Wallet, Gauge, PiggyBank } from "lucide-react";
import type { Listing, TrayTotals } from "./data";
import { formatUsd } from "./data";
import { ACCENT, INK, MUTED_TEXT_ON_TINT, STAT_LABEL, SURFACE_TINT } from "./tokens";

interface TrayProps {
  totals: TrayTotals;
  keptListings: Listing[];
  deckSize: number;
  /** Only the hero's copy of this tray should speak updates out loud — see landing-client.tsx. */
  announce?: boolean;
}

// Rendered twice on this page (once inside Hero, once inside ClosingCta) from the exact same
// `TrayTotals` object each time — this component never recomputes or re-guesses a number, it only
// formats whatever `computeTrayTotals` already decided. That's what keeps the closing section's
// summary from drifting into a hand-typed figure that stops matching what was actually swiped.
export function Tray({ totals, keptListings, deckSize, announce = false }: TrayProps) {
  const prefersReducedMotion = useReducedMotion();
  const { keptCount, combinedPrice, totalSavings, avgGradeLabel } = totals;

  return (
    <div
      className="rounded-2xl border border-emerald-100 p-4 sm:p-5"
      style={{ backgroundColor: SURFACE_TINT }}
    >
      <div className="flex items-center justify-between gap-2">
        <p className={`flex items-center gap-1.5 ${STAT_LABEL}`} style={{ color: ACCENT }}>
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          Your shortlist
        </p>
        <span className={`text-[11px] font-normal ${MUTED_TEXT_ON_TINT}`}>
          {keptCount} of {deckSize} reviewed kept
        </span>
      </div>

      {keptCount === 0 ? (
        <p className={`mt-3 text-sm font-normal leading-[1.6] ${MUTED_TEXT_ON_TINT}`}>
          Nothing kept yet — swipe or tap a card right to add its piece here. The three numbers
          below only fill in once something has.
        </p>
      ) : (
        <AnimatePresence mode="wait">
          <motion.dl
            key={`${keptCount}-${combinedPrice}`}
            initial={prefersReducedMotion ? undefined : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="mt-3 grid grid-cols-3 gap-3"
          >
            <TrayStat icon={<Wallet className="h-3.5 w-3.5" aria-hidden="true" />} label="Combined price" value={formatUsd(combinedPrice)} />
            <TrayStat icon={<Gauge className="h-3.5 w-3.5" aria-hidden="true" />} label="Avg. condition" value={avgGradeLabel ?? "—"} />
            <TrayStat icon={<PiggyBank className="h-3.5 w-3.5" aria-hidden="true" />} label="Saved vs retail" value={formatUsd(totalSavings)} emphasize />
          </motion.dl>
        </AnimatePresence>
      )}

      {keptCount > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Pieces currently in your shortlist">
          {keptListings.map((listing) => (
            <li key={listing.id} className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-zinc-200">
              <Image
                src={`https://images.unsplash.com/photo-${listing.image.id}?w=80&h=80&fit=crop&q=80`}
                alt={listing.name}
                fill
                sizes="40px"
                className="object-cover"
              />
            </li>
          ))}
        </ul>
      )}

      {/* A single announcing copy of this tray exists on the page (the hero's) so switching
          decisions reads out once per swipe, not twice from two mounted trays saying the same
          thing. The closing-section copy renders the identical totals silently. */}
      {announce && (
        <p aria-live="polite" className="sr-only">
          {keptCount === 0
            ? "Shortlist empty."
            : `Shortlist: ${keptCount} kept, combined price ${formatUsd(combinedPrice)}, average condition ${avgGradeLabel}, saved ${formatUsd(totalSavings)} versus retail.`}
        </p>
      )}
    </div>
  );
}

function TrayStat({ icon, label, value, emphasize }: { icon: ReactNode; label: string; value: string; emphasize?: boolean }) {
  // Both branches here use ACCENT (#047857), never ACCENT_FILL (#059669), even for the
  // emphasized "saved vs retail" figure — at 17px base size this stat value sits just under the
  // ~18.66px bold cutoff for the large-text exemption, so it needs the 4.5:1 small-text floor.
  // ACCENT clears that (5.206:1 against this panel's emerald-50 tint); ACCENT_FILL only clears
  // the laxer 3:1 large-text floor, which isn't the floor that actually applies here.
  return (
    <div>
      <dt className={`flex items-center gap-1 ${STAT_LABEL}`} style={{ color: ACCENT }}>
        {icon}
        <span>{label}</span>
      </dt>
      <dd
        className="mt-1 truncate text-[17px] font-extrabold leading-tight sm:text-[19px]"
        style={{ color: emphasize ? ACCENT : INK }}
      >
        {value}
      </dd>
    </div>
  );
}
