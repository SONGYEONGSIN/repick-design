"use client";

import { useId, useState, type ReactNode } from "react";
import Image from "next/image";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type PanInfo } from "framer-motion";
import { ChevronDown, ChevronUp, ShieldCheck, Sparkles, ArrowDownRight } from "lucide-react";
import type { Listing } from "./data";
import { retailDiscountPct, formatUsd } from "./data";
import { ACCENT, FOCUS_RING, INK } from "./tokens";

interface SwipeCardProps {
  listing: Listing;
  position: number; // 1-based index into the deck, for the "card N of total" label
  total: number;
  onDecide: (decision: "kept" | "passed") => void;
}

const DRAG_DISTANCE_TO_DECIDE = 110;
const FLY_OFF_DISTANCE = 560;

// This is the card the user actually drags. Dragging past the threshold in either direction flings
// it the rest of the way off-screen and THEN calls `onDecide` — the same function the two buttons
// below call directly — so a drag and a button press both end at one decision path, never two
// branches that could disagree about what just happened to the tray.
export function SwipeCard({ listing, position, total, onDecide }: SwipeCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const [reasoningOpen, setReasoningOpen] = useState(false);
  const reasoningId = useId();
  const discountPct = retailDiscountPct(listing);

  // `x` is handed to the element below as its own position AND as the thing `drag="x"` moves, so
  // dragging and the imperative fly-off/spring-back below are reading and writing the same value
  // instead of two separate position systems fighting each other. `rotate` just rides along with
  // it — a card tilts a little as it moves sideways, it doesn't move dead straight.
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-FLY_OFF_DISTANCE, FLY_OFF_DISTANCE], [-10, 10]);

  function handleDragEnd(_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    if (info.offset.x > DRAG_DISTANCE_TO_DECIDE) {
      if (prefersReducedMotion) {
        onDecide("kept");
      } else {
        animate(x, FLY_OFF_DISTANCE, { type: "spring", stiffness: 300, damping: 30 }).then(() => onDecide("kept"));
      }
    } else if (info.offset.x < -DRAG_DISTANCE_TO_DECIDE) {
      if (prefersReducedMotion) {
        onDecide("passed");
      } else {
        animate(x, -FLY_OFF_DISTANCE, { type: "spring", stiffness: 300, damping: 30 }).then(() => onDecide("passed"));
      }
    } else {
      // Under the threshold — spring back to center instead of leaving the card wherever the
      // pointer let go of it.
      animate(x, 0, { type: "spring", stiffness: 500, damping: 32 });
    }
  }

  return (
    <motion.article
      drag="x"
      dragElastic={0.18}
      dragConstraints={{ left: -FLY_OFF_DISTANCE, right: FLY_OFF_DISTANCE }}
      onDragEnd={handleDragEnd}
      style={{ x, rotate: prefersReducedMotion ? 0 : rotate }}
      whileDrag={prefersReducedMotion ? undefined : { scale: 1.015 }}
      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
      transition={prefersReducedMotion ? { duration: 0.12 } : { type: "spring", stiffness: 420, damping: 34 }}
      className="w-full cursor-grab touch-pan-y select-none rounded-2xl border border-zinc-200 bg-white p-3 shadow-[0_1px_3px_rgba(0,0,0,0.06)] active:cursor-grabbing sm:p-4"
      aria-label={`Listing ${position} of ${total}: ${listing.name}, condition grade ${listing.conditionGrade}, ${listing.matchPct} percent match, ${discountPct} percent below retail`}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-zinc-100">
        <Image
          src={`https://images.unsplash.com/photo-${listing.image.id}?w=640&h=480&fit=crop&q=80`}
          alt={listing.image.alt}
          fill
          sizes="(min-width: 1024px) 380px, 90vw"
          className="object-cover"
          draggable={false}
        />
      </div>

      {/* Badge row sits BELOW the photo frame, not overlaid on top of it — match%, grade,
          verification and discount all read as plain text next to their icon, not as a color
          standing in for the number. */}
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <Chip>Grade {listing.conditionGrade}</Chip>
        <Chip icon={<Sparkles className="h-3 w-3" aria-hidden="true" style={{ color: ACCENT }} />}>{listing.matchPct}% match</Chip>
        <Chip icon={<ShieldCheck className="h-3 w-3" aria-hidden="true" style={{ color: ACCENT }} />}>{listing.verification}</Chip>
        <Chip icon={<ArrowDownRight className="h-3 w-3" aria-hidden="true" style={{ color: ACCENT }} />} tone="accent">
          {discountPct}% below retail
        </Chip>
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[15px] font-extrabold" style={{ color: INK }}>
            {listing.name}
          </p>
          <p className="text-xs font-normal text-zinc-500">{listing.category}</p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[15px] font-extrabold" style={{ color: INK }}>
            {formatUsd(listing.price)}
          </p>
          <p className="text-[11px] font-normal text-zinc-500 line-through">{formatUsd(listing.retailPrice)}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setReasoningOpen((open) => !open)}
        aria-expanded={reasoningOpen}
        aria-controls={reasoningId}
        className={`mt-2 inline-flex min-h-9 items-center gap-1 rounded-full px-2 text-[12px] font-semibold text-zinc-600 transition-colors duration-150 hover:bg-zinc-100 hover:text-zinc-900 ${FOCUS_RING}`}
      >
        {reasoningOpen ? <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" /> : <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />}
        Why the AI picked this
      </button>

      {reasoningOpen && (
        <ul id={reasoningId} className="mt-1 max-w-[248px] space-y-1 text-[13px] font-normal leading-[1.6] text-zinc-600">
          {listing.reasoning.map((line) => (
            <li key={line} className="flex gap-1.5">
              <span aria-hidden="true" className="mt-[7px] h-1 w-1 shrink-0 rounded-full" style={{ backgroundColor: ACCENT }} />
              {line}
            </li>
          ))}
        </ul>
      )}
    </motion.article>
  );
}

function Chip({ children, icon, tone = "neutral" }: { children: ReactNode; icon?: ReactNode; tone?: "neutral" | "accent" }) {
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full border border-zinc-200 px-2 py-1 text-[11px] font-semibold text-zinc-700"
      style={tone === "accent" ? { color: ACCENT, borderColor: "rgba(4, 120, 87, 0.25)" } : undefined}
    >
      {icon}
      {children}
    </span>
  );
}
