"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Gauge, Layers, X } from "lucide-react";
import type { Listing, TasteProfile } from "./data";
import { profileSentence } from "./data";
import { ACCENT_DEEP, ACCENT_TINT, INK, MUTED_ON_TINT, STAT_LABEL } from "./tokens";

interface TallyProps {
  profile: TasteProfile;
  deckSize: number;
  acceptedListings: Listing[];
  /** Only the hero's copy of this panel should speak updates out loud — see landing-client.tsx. */
  announce?: boolean;
}

// Rendered twice on the page (once inside Hero, once inside the closing section) from the exact
// same `TasteProfile` object each time — this component only formats numbers it is handed, it
// never recomputes its own guess at "top category" or "average match." That is what keeps the
// closing section's echo honest instead of a hand-typed line that quietly stops matching the deck.
export function Tally({ profile, deckSize, acceptedListings, announce = false }: TallyProps) {
  const prefersReducedMotion = useReducedMotion();
  const { likedCount, passedCount, remaining } = profile;
  const sentence = profileSentence(profile);

  return (
    <div className="rounded-2xl border border-rose-100 p-4 sm:p-5" style={{ backgroundColor: ACCENT_TINT }}>
      <div className="flex items-center justify-between gap-2">
        <p className={`flex items-center gap-1.5 ${STAT_LABEL}`} style={{ color: ACCENT_DEEP }}>
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          Taste profile
        </p>
        <span className={`text-[12px] font-normal ${MUTED_ON_TINT}`}>{remaining} left in deck</span>
      </div>

      {/* Visible at rest — not a hover reveal. A fresh page load already shows the zero-state
          counts below; swiping updates the same spot in place, it never has to be discovered. */}
      <dl className="mt-3 grid grid-cols-2 gap-3">
        <TallyStat icon={<Check className="h-3.5 w-3.5" aria-hidden="true" />} label="Accepted" value={String(likedCount)} />
        <TallyStat icon={<X className="h-3.5 w-3.5" aria-hidden="true" />} label="Rejected" value={String(passedCount)} />
      </dl>

      <AnimatePresence mode="wait">
        <motion.p
          key={sentence}
          initial={prefersReducedMotion ? undefined : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="mt-4 flex items-start gap-2 text-[14px] font-normal leading-[1.5] text-zinc-700"
        >
          <Gauge className="mt-[3px] h-3.5 w-3.5 shrink-0" aria-hidden="true" style={{ color: ACCENT_DEEP }} />
          <span>{sentence}</span>
        </motion.p>
      </AnimatePresence>

      {likedCount > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2" aria-label="Pieces currently accepted into your taste profile">
          {acceptedListings.map((listing) => (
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

      {/* One announcing copy of this panel exists on the page (the hero's) so a decision reads
          out once per swipe, not twice from two mounted copies saying the same thing. The closing
          section's copy renders the identical profile silently. */}
      {announce && (
        <p aria-live="polite" className="sr-only">
          {likedCount === 0
            ? `Taste profile: nothing accepted yet, ${remaining} of ${deckSize} remaining.`
            : `Taste profile updated: ${likedCount} accepted, ${passedCount} rejected, ${sentence}`}
        </p>
      )}
    </div>
  );
}

function TallyStat({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return (
    <div>
      <dt className={`flex items-center gap-1 ${STAT_LABEL}`} style={{ color: ACCENT_DEEP }}>
        {icon}
        <span>{label}</span>
      </dt>
      <dd className="mt-1 text-[20px] font-extrabold leading-tight tabular-nums" style={{ color: INK }}>
        {value}
      </dd>
    </div>
  );
}
