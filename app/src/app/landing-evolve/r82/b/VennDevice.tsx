"use client";

import { useId } from "react";
import { motion } from "framer-motion";
import { Check, ShieldCheck, Tag, Truck } from "lucide-react";
import {
  CIRCLES,
  FILTER_KEYS,
  VIEW_H,
  VIEW_W,
  type FilterKey,
  matchesActive,
  placeListings,
} from "./venn-geometry";
import { LISTINGS, countForActive, dropGains, FILTER_META } from "./data";
import { ACCENT, ACCENT_TEXT, FOCUS_RING_ON_ACCENT, INK, MUTED, ON_ACCENT_INK } from "./tokens";
import { useCanAnimate } from "./useMotionSafe";

// Computed once, at module load: real point-in-circle placement for every fixed listing against
// the three fixed circles in venn-geometry.ts. Nothing here is randomized or recomputed per
// render — this Map is the single source of dot positions both the Hero's compact device and the
// Value section's full device read from.
const POSITIONS = placeListings(LISTINGS);

const FILTER_ICON: Record<FilterKey, typeof ShieldCheck> = {
  verified: ShieldCheck,
  fairPrice: Tag,
  ships48h: Truck,
};

export type Active = Record<FilterKey, boolean>;

function FilterToggles({
  active,
  onToggle,
  labelledBy,
}: {
  active: Active;
  onToggle: (key: FilterKey) => void;
  labelledBy: string;
}) {
  return (
    <div role="group" aria-labelledby={labelledBy} className="flex flex-wrap gap-2">
      {FILTER_KEYS.map((key) => {
        const meta = FILTER_META[key];
        const Icon = FILTER_ICON[key];
        const isActive = active[key];
        return (
          <button
            key={key}
            type="button"
            aria-pressed={isActive}
            onClick={() => onToggle(key)}
            className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-full border px-3.5 py-2 text-[13px] font-semibold transition-colors duration-150 ease-out motion-reduce:transition-none ${FOCUS_RING_ON_ACCENT}`}
            style={
              isActive
                ? { backgroundColor: ACCENT, borderColor: ACCENT, color: ON_ACCENT_INK }
                : { backgroundColor: "#FFFFFF", borderColor: "#E4E4E7", color: MUTED }
            }
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {meta.label}
          </button>
        );
      })}
    </div>
  );
}

function Diagram({ active, dotRadius }: { active: Active; dotRadius: number }) {
  const canAnimate = useCanAnimate();

  return (
    <svg
      aria-hidden="true"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      width="100%"
      preserveAspectRatio="xMidYMid meet"
      style={{ aspectRatio: `${VIEW_W} / ${VIEW_H}` }}
      className="block max-w-full"
    >
      {CIRCLES.map((c) => {
        const isActive = active[c.key];
        return (
          <circle
            key={c.key}
            cx={c.cx}
            cy={c.cy}
            r={c.r}
            fill={ACCENT}
            fillOpacity={isActive ? 0.12 : 0}
            stroke={isActive ? ACCENT_TEXT : "#A1A1AA"}
            strokeWidth={1.75}
            strokeDasharray={isActive ? undefined : "5 4"}
          />
        );
      })}

      {LISTINGS.map((listing) => {
        const pos = POSITIONS.get(listing.id);
        if (!pos) return null;
        const isMatch = matchesActive(listing, active);
        const fill = isMatch ? ACCENT_TEXT : "#D4D4D8";
        const targetOpacity = isMatch ? 1 : 0.4;
        const targetScale = isMatch ? 1 : 0.78;

        if (!canAnimate) {
          return (
            <circle
              key={listing.id}
              cx={pos.x}
              cy={pos.y}
              r={dotRadius}
              fill={fill}
              opacity={targetOpacity}
            />
          );
        }

        return (
          <motion.circle
            key={listing.id}
            cx={pos.x}
            cy={pos.y}
            r={dotRadius}
            fill={fill}
            initial={false}
            animate={{ opacity: targetOpacity, scale: targetScale }}
            style={{ transformBox: "fill-box", transformOrigin: "center" }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          />
        );
      })}
    </svg>
  );
}

export function VennDevice({
  active,
  onToggle,
  variant = "compact",
}: {
  active: Active;
  onToggle: (key: FilterKey) => void;
  variant?: "compact" | "full";
}) {
  const togglesId = useId();
  const count = countForActive(active);
  const gains = dropGains(active);
  const topGain = gains[0];

  const liveSentence = `${count} of ${LISTINGS.length} listings currently clear every check you've turned on.${
    topGain ? ` Turning off "${FILTER_META[topGain.key].label}" would reveal ${topGain.gain} more.` : ""
  }`;

  const isFull = variant === "full";

  return (
    <div className="flex flex-col gap-3">
      <p id={togglesId} className="sr-only">
        Quality checks — toggle any combination on or off
      </p>
      <FilterToggles active={active} onToggle={onToggle} labelledBy={togglesId} />

      <div
        className={`grid gap-3 ${isFull ? "sm:grid-cols-[minmax(0,1fr)_240px]" : "grid-cols-[minmax(0,1fr)_104px] items-center"}`}
      >
        <div className={isFull ? "mx-auto w-full max-w-[380px] sm:mx-0" : "w-full"}>
          <Diagram active={active} dotRadius={isFull ? 6.5 : 5} />
        </div>

        <div className={`flex flex-col ${isFull ? "justify-center gap-3" : "gap-1"}`}>
          <p
            className={`[font-family:var(--font-display-grotesk)] font-bold tabular-nums ${isFull ? "text-[28px]" : "text-[20px]"}`}
            style={{ color: INK }}
          >
            {count}
            <span className="ml-1 text-[13px] font-semibold" style={{ color: MUTED }}>
              / {LISTINGS.length}
            </span>
          </p>
          <p className={`text-[12px] font-normal leading-[1.5]`} style={{ color: MUTED }}>
            {count === 1 ? "listing clears" : "listings clear"} every active check
          </p>
          {topGain ? (
            <p className="text-[12px] font-semibold leading-[1.4]" style={{ color: ACCENT_TEXT }}>
              <Check className="mr-1 inline h-3.5 w-3.5" aria-hidden="true" />
              Drop &ldquo;{FILTER_META[topGain.key].label}&rdquo; to see {topGain.gain} more
            </p>
          ) : null}
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {liveSentence}
      </p>
    </div>
  );
}
