"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { BadgeCheck, Move, ShieldCheck, Sparkles } from "lucide-react";
import {
  discountPercent,
  featured,
  featuredInspectionPhoto,
  gradeForScore,
  items,
  lerp,
  unsplashUrl,
} from "./data";
import {
  ACCENT_TINT,
  CAPTION,
  DRAG_HANDLE,
  EYEBROW,
  FOLIO,
  GHOST_BUTTON,
  PRIMARY_BUTTON,
  PROSE_MEASURE,
  STAT_TRACK,
} from "./styles";

// The two items shown alongside the wipe as already-certified companions — proof
// that the wipe on the left isn't a one-off demo, it's how every listing here works.
const companions = [items[1], items[2]];

type HeroProps = {
  depth: number;
  onDepthChange: (next: number) => void;
};

export default function Hero({ depth, onDepthChange }: HeroProps) {
  const reduceMotion = useReducedMotion();
  const frameRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  // Kept current via effect rather than read directly, so the window listener
  // below can stay bound for the whole drag without re-subscribing on every
  // depth update (onDepthChange closes over a fresh `depth` each render).
  const onDepthChangeRef = useRef(onDepthChange);
  useEffect(() => {
    onDepthChangeRef.current = onDepthChange;
  }, [onDepthChange]);

  const score = lerp(featured.sellerScore, featured.repickScore, depth / 100);
  const price = lerp(featured.listingPrice, featured.verifiedPrice, depth / 100);
  const grade = gradeForScore(score);
  const saved = featured.listingPrice - price;
  const savedPercent = (saved / featured.listingPrice) * 100;

  const depthFromClientX = useCallback((clientX: number) => {
    const el = frameRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const ratio = (clientX - rect.left) / rect.width;
    return Math.min(100, Math.max(0, ratio * 100));
  }, []);

  useEffect(() => {
    if (!dragging) return;
    function handleMove(e: PointerEvent) {
      const next = depthFromClientX(e.clientX);
      if (next !== null) onDepthChangeRef.current(next);
    }
    function handleUp() {
      setDragging(false);
    }
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };
  }, [dragging, depthFromClientX]);

  function startDrag(clientX: number) {
    setDragging(true);
    const next = depthFromClientX(clientX);
    if (next !== null) onDepthChange(next);
  }

  function handleKeyDown(e: ReactKeyboardEvent<HTMLDivElement>) {
    const step = e.shiftKey ? 20 : 5;
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      onDepthChange(Math.max(0, depth - step));
    } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      onDepthChange(Math.min(100, depth + step));
    } else if (e.key === "Home") {
      e.preventDefault();
      onDepthChange(0);
    } else if (e.key === "End") {
      e.preventDefault();
      onDepthChange(100);
    }
  }

  return (
    <section className="relative mx-auto max-w-[1180px] px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pt-10">
      {/*
        Three grid children, not two: on narrow screens they stack in DOM
        order (headline -> device -> extras), so the wipe and its live
        readout land right under a short headline instead of after a full
        CTA-and-companion-cards block. At `lg` the explicit column/row
        placement below puts the device beside both of the other two,
        restoring the original two-column read without reordering anything.
      */}
      <div className="grid gap-8 lg:grid-cols-2 lg:items-start lg:gap-14">
        <motion.div
          className="order-1 lg:order-none lg:col-start-1 lg:row-start-1"
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        >
          <p className={EYEBROW}>repick · camera &amp; lens resale</p>
          <h1 className="mt-3 font-[family-name:var(--font-display-wide)] text-[clamp(2.5rem,9vw,3.4rem)] lg:text-[clamp(3.2rem,4.2vw,4.75rem)] leading-[0.98] font-extrabold tracking-[-0.02em] text-white">
            Drag past the
            <br />
            listing photo.
          </h1>
          <p className={`mt-4 text-base sm:text-lg leading-[1.6] text-zinc-400 ${PROSE_MEASURE}`}>
            Sellers photograph their gear at its best angle. Pull the handle
            toward repick&apos;s own inspection shot instead.
          </p>
        </motion.div>

        {/* The True Frame wipe device — the hero's manipulation, and its own
            full proof row (match%, grade, verification, discount) together. */}
        <motion.div
          className="order-2 lg:order-none lg:col-start-2 lg:row-span-2 lg:row-start-1"
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut", delay: reduceMotion ? 0 : 0.1 }}
        >
          <div className="flex items-center justify-between">
            <p className={CAPTION}>Listing photo → repick inspection</p>
            <p className={FOLIO}>01</p>
          </div>

          <div
            ref={frameRef}
            className="relative mt-3 aspect-[16/10] w-full touch-none select-none overflow-hidden rounded-2xl bg-zinc-900"
            onPointerDown={(e) => startDrag(e.clientX)}
          >
            <Image
              src={unsplashUrl(featured.sellerPhoto, 900)}
              alt={`${featured.name}, as photographed in the seller's original listing`}
              fill
              priority
              sizes="(min-width: 1024px) 560px, 92vw"
              className="pointer-events-none object-cover"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{ clipPath: `inset(0 ${100 - depth}% 0 0)` }}
            >
              <Image
                src={unsplashUrl(featuredInspectionPhoto, 900)}
                alt={`${featured.name}, photographed by repick's own inspection team`}
                fill
                sizes="(min-width: 1024px) 560px, 92vw"
                className="object-cover"
              />
            </div>
            <div
              className="pointer-events-none absolute inset-y-0 w-0.5 bg-white/80"
              style={{ left: `${depth}%` }}
              aria-hidden="true"
            />
            <div
              role="slider"
              tabIndex={0}
              aria-label="Inspection depth"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(depth)}
              aria-valuetext={`${Math.round(depth)} percent inspected, grade ${grade}`}
              onPointerDown={(e) => {
                e.stopPropagation();
                startDrag(e.clientX);
              }}
              onKeyDown={handleKeyDown}
              className={`${DRAG_HANDLE} absolute top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize`}
              style={{ left: `${depth}%` }}
            >
              <Move className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>

          {/* Live, continuous readout — recomputed from `depth` every render,
              not a discrete before/after swap. Carries all four proof types
              the brief asks for (match%, grade, verification, discount) on
              this one device, so it stands on its own even before a viewer
              scrolls to the companion cards below. */}
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-white">
              <Sparkles className="h-3.5 w-3.5" style={{ color: ACCENT_TINT }} aria-hidden="true" />
              {featured.matchPercent}% match
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-400">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              repick-inspected
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-5 border-t border-white/10 pt-4">
            <div>
              <p className={CAPTION}>Condition grade</p>
              <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-white">{grade}</p>
            </div>
            <div>
              <p className={CAPTION}>Certified price</p>
              <p className="mt-1 text-2xl sm:text-3xl font-extrabold text-white">
                ${Math.round(price).toLocaleString("en-US")}
              </p>
              <p className="mt-1 text-xs text-zinc-400">
                listed at ${featured.listingPrice.toLocaleString("en-US")} · −
                {savedPercent.toFixed(0)}%
              </p>
            </div>
            <div className="text-right">
              <p className={CAPTION}>Inspection depth</p>
              <p
                className={`${STAT_TRACK} mt-1 text-2xl sm:text-3xl font-extrabold`}
                style={{ color: ACCENT_TINT }}
              >
                {Math.round(depth)}%
              </p>
            </div>
          </div>
        </motion.div>

        {/* CTA + companion proof cards. Still inside Hero's own render tree
            (the brief's test), but ordered after the device on narrow
            screens since the device above already carries full proof on
            its own — this block is reinforcement, not the only copy of it. */}
        <motion.div
          className="order-3 lg:order-none lg:col-start-1 lg:row-start-2"
          initial={reduceMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut", delay: reduceMotion ? 0 : 0.15 }}
        >
          <div className="flex flex-wrap items-center gap-4">
            <a href="#showcase" className={PRIMARY_BUTTON}>
              Browse inspected gear
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </a>
            <a href="#value" className={GHOST_BUTTON}>
              See how grading works
            </a>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4">
            {companions.map((item) => (
              <CompanionCard key={item.id} itemId={item.id} />
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function CompanionCard({ itemId }: { itemId: string }) {
  const item = items.find((candidate) => candidate.id === itemId);
  if (!item) return null;
  const discount = discountPercent(item);
  const grade = gradeForScore(item.repickScore);
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-zinc-800">
        <Image
          src={unsplashUrl(item.sellerPhoto, 240)}
          alt={`${item.name}, listing photo`}
          fill
          sizes="140px"
          className="object-cover"
        />
      </div>
      <p className="mt-2 truncate text-sm font-semibold text-white">{item.name}</p>
      <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="inline-flex items-center gap-1 text-[0.68rem] font-semibold text-zinc-400">
          <Sparkles className="h-3 w-3" style={{ color: ACCENT_TINT }} aria-hidden="true" />
          {item.matchPercent}% match
        </span>
        <span className="text-[0.68rem] font-semibold text-white">Grade {grade}</span>
      </div>
      <div className="mt-1 flex items-center gap-x-2 gap-y-1 flex-wrap">
        <span className="inline-flex items-center gap-1 text-[0.68rem] font-semibold text-zinc-400">
          <ShieldCheck className="h-3 w-3" aria-hidden="true" /> Verified
        </span>
        <span className="inline-flex items-center gap-1 text-[0.68rem] font-semibold" style={{ color: ACCENT_TINT }}>
          <BadgeCheck className="h-3 w-3" aria-hidden="true" /> −{discount.toFixed(0)}%
        </span>
      </div>
    </div>
  );
}
