"use client";

import { useId, useState, type ReactNode } from "react";
import Image from "next/image";
import { animate, motion, useMotionValue, useReducedMotion, useTransform, type PanInfo } from "framer-motion";
import { ChevronDown, ChevronUp, ShieldCheck, Sparkles, Tag as TagIcon } from "lucide-react";
import type { Listing } from "./data";
import { retailDiscountPct, formatUsd } from "./data";
import { ACCENT, FOCUS_RING, INK } from "./tokens";

interface DeckCardProps {
  listing: Listing;
  position: number; // 1-based index into the deck, for the "N of total" label
  total: number;
  onDecide: (decision: "accepted" | "rejected") => void;
}

const DRAG_THRESHOLD = 110;
const FLY_OFF_DISTANCE = 540;

// The card the visitor actually drags. Dragging past the threshold in either direction flings it
// the rest of the way off-screen and THEN calls `onDecide` — the exact same function the Reject
// and Accept buttons below call directly — so a drag and a button press land on one decision
// path, never two branches that could disagree about what the running tally does next.
export function DeckCard({ listing, position, total, onDecide }: DeckCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const [reasoningOpen, setReasoningOpen] = useState(false);
  const reasoningId = useId();
  const discountPct = retailDiscountPct(listing);

  // `x` both positions the card and is what `drag="x"` writes to, so the pointer-driven drag and
  // the imperative fly-off/spring-back below read and write one shared value instead of two
  // position systems disagreeing about where the card is.
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-FLY_OFF_DISTANCE, FLY_OFF_DISTANCE], [-9, 9]);
  const likeOpacity = useTransform(x, [20, DRAG_THRESHOLD], [0, 1]);
  const passOpacity = useTransform(x, [-DRAG_THRESHOLD, -20], [1, 0]);

  function handleDragEnd(_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    if (info.offset.x > DRAG_THRESHOLD) {
      if (prefersReducedMotion) {
        onDecide("accepted");
      } else {
        animate(x, FLY_OFF_DISTANCE, { type: "spring", stiffness: 320, damping: 32 }).then(() => onDecide("accepted"));
      }
    } else if (info.offset.x < -DRAG_THRESHOLD) {
      if (prefersReducedMotion) {
        onDecide("rejected");
      } else {
        animate(x, -FLY_OFF_DISTANCE, { type: "spring", stiffness: 320, damping: 32 }).then(() => onDecide("rejected"));
      }
    } else {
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
      className="relative w-full cursor-grab touch-pan-y select-none rounded-[20px] border border-zinc-200 bg-white p-3 shadow-[0_1px_2px_rgba(21,19,26,0.06)] active:cursor-grabbing sm:p-3.5"
      aria-label={`Listing ${position} of ${total}: ${listing.name}, condition grade ${listing.conditionGrade}, ${listing.matchPct} percent match, ${discountPct} percent below retail`}
    >
      {/* Drag-follow decision labels — purely visual reinforcement of the same threshold the
          buttons below trigger explicitly; never the only way to see what a drag is about to do. */}
      {!prefersReducedMotion && (
        <>
          <motion.span
            aria-hidden="true"
            style={{ opacity: likeOpacity, borderColor: ACCENT, color: ACCENT }}
            className="pointer-events-none absolute right-5 top-5 z-10 rounded-md border-2 px-2 py-0.5 text-[13px] font-extrabold uppercase tracking-[0.12em]"
          >
            Accept
          </motion.span>
          <motion.span
            aria-hidden="true"
            style={{ opacity: passOpacity }}
            className="pointer-events-none absolute left-5 top-5 z-10 rounded-md border-2 border-zinc-400 px-2 py-0.5 text-[13px] font-extrabold uppercase tracking-[0.12em] text-zinc-500"
          >
            Reject
          </motion.span>
        </>
      )}

      <div className="relative aspect-[4/3] overflow-hidden rounded-[14px] bg-zinc-100">
        <Image
          src={`https://images.unsplash.com/photo-${listing.image.id}?w=640&h=480&fit=crop&q=80`}
          alt={listing.image.alt}
          fill
          sizes="(min-width: 1024px) 360px, 88vw"
          className="object-cover"
          draggable={false}
        />
        {/* Badge scrim fixed to the photo frame's bottom edge — never overlaid near a corner,
            so a failed image load's free-flowing alt text never collides with it. A flat,
            semi-opaque bar, not a gradient. */}
        <div
          className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 px-3 py-2"
          style={{ backgroundColor: "rgba(21, 19, 26, 0.72)" }}
        >
          <span className="text-[12px] font-extrabold text-white">{listing.matchPct}% match</span>
          <span className="text-[11px] font-semibold text-white/85">Grade {listing.conditionGrade}</span>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <Chip icon={<ShieldCheck className="h-3 w-3" aria-hidden="true" style={{ color: ACCENT }} />}>
          {listing.verification}
        </Chip>
        <Chip icon={<TagIcon className="h-3 w-3" aria-hidden="true" style={{ color: ACCENT }} />} tone="accent">
          {discountPct}% below retail
        </Chip>
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[15px] font-extrabold" style={{ color: INK }}>
            {listing.name}
          </p>
          <p className="text-[12px] font-normal text-zinc-500">
            {listing.era} &middot; {listing.category}
          </p>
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
        <ul id={reasoningId} className="mt-1 space-y-1 text-[13px] font-normal leading-[1.55] text-zinc-600">
          {listing.reasoning.map((line) => (
            <li key={line} className="flex gap-1.5">
              <Sparkles className="mt-[2px] h-3 w-3 shrink-0" aria-hidden="true" style={{ color: ACCENT }} />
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
      style={tone === "accent" ? { color: ACCENT, borderColor: "rgba(225, 29, 72, 0.25)" } : undefined}
    >
      {icon}
      {children}
    </span>
  );
}
