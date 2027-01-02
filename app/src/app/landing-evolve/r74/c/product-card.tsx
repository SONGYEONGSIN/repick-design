"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Fingerprint,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Zap,
  type LucideIcon,
} from "lucide-react";
import {
  rankAxesForPersona,
  tagForAxis,
  type Axis,
  type Listing,
  type PersonaId,
} from "./data";
import { ACCENT, ACCENT_SOFT, CAPTION, INK, MUTED_CAPTION } from "./tokens";
import { MediaTile } from "./media-tile";

const AXIS_ICON: Record<Axis, LucideIcon> = {
  condition: ShieldCheck,
  returns: RotateCcw,
  rarity: Sparkles,
  provenance: Fingerprint,
  margin: TrendingUp,
  turnover: Zap,
};

interface ProductCardProps {
  listing: Listing;
  personaId: PersonaId;
  index: number;
}

export function ProductCard({ listing, personaId, index }: ProductCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const ranked = rankAxesForPersona(personaId, listing).slice(0, 3);

  return (
    <motion.li
      layout
      className="list-none rounded-2xl border border-zinc-200 bg-white p-3.5 sm:p-4"
      whileHover={prefersReducedMotion ? undefined : { y: -3 }}
      transition={{ duration: 0.18 }}
    >
      <div className="flex items-start gap-3">
        <MediaTile index={index} />
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold" style={{ color: INK }}>
            {listing.name}
          </p>
          <p className={`text-xs ${MUTED_CAPTION}`}>
            {listing.colorway} · {listing.resalePrice} avg resale
          </p>
        </div>
      </div>

      <p className={`${CAPTION} mt-3 ${MUTED_CAPTION}`}>Matched on</p>
      <motion.div layout className="mt-1.5 flex flex-wrap items-center gap-1.5">
        <AnimatePresence mode="popLayout" initial={false}>
          {ranked.map((axis, position) => {
            const Icon = AXIS_ICON[axis];
            const label = tagForAxis(axis, listing.metrics);
            const isBadge = position === 0;
            return (
              <motion.span
                key={axis}
                layout
                initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-semibold leading-none"
                style={
                  isBadge
                    ? { backgroundColor: ACCENT, color: "#ffffff" }
                    : { backgroundColor: ACCENT_SOFT, color: INK }
                }
              >
                <Icon className="h-3 w-3 shrink-0" strokeWidth={2.25} aria-hidden="true" />
                {label}
              </motion.span>
            );
          })}
        </AnimatePresence>
      </motion.div>
      <span className="sr-only" aria-live="polite">
        {`For the ${personaId.replace("-", " ")} view, ${listing.name} leads with ${tagForAxis(
          ranked[0],
          listing.metrics,
        )}.`}
      </span>
    </motion.li>
  );
}

