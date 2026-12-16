"use client";

import { useCallback, useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronsLeftRight } from "lucide-react";
import { HERO_ITEM, cx, focusRing } from "./data";

type Props = {
  value: number;
  onChange: (next: number) => void;
};

const STEP = 4;

/**
 * The hero device: a draggable vertical handle that wipes between the
 * seller's listing photo and repick's own inspection photo of the same
 * camera. Position is plain state (`value`, 0–100) owned by the caller —
 * everything here reads and writes that number. It never animates itself
 * into view: the clip-path is derived straight from `value` on every
 * render, so the first paint (server-rendered, no JS required to look
 * correct) already shows the two photos split exactly where `value` says.
 */
export default function RevealWipe({ value, onChange }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const reduced = useReducedMotion();

  const pctFromClientX = useCallback((clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return value;
    const raw = ((clientX - rect.left) / rect.width) * 100;
    return Math.min(100, Math.max(0, Math.round(raw)));
  }, [value]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    setDragging(true);
    onChange(pctFromClientX(e.clientX));
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    onChange(pctFromClientX(e.clientX));
  };
  const endDrag = () => setDragging(false);

  const onTrackPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    onChange(pctFromClientX(e.clientX));
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      onChange(Math.max(0, value - STEP));
    } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      onChange(Math.min(100, value + STEP));
    } else if (e.key === "Home") {
      e.preventDefault();
      onChange(0);
    } else if (e.key === "End") {
      e.preventDefault();
      onChange(100);
    }
  };

  const inspectionRevealed = value >= 50;

  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3 text-[0.68rem] font-semibold uppercase tracking-[0.16em]">
        <span className={cx(inspectionRevealed ? "text-[#FDA4AF]" : "text-[#A1A1AA]")}>
          repick inspection photo
        </span>
        <span className={cx(!inspectionRevealed ? "text-[#FDA4AF]" : "text-[#A1A1AA]")}>
          seller&apos;s listing photo
        </span>
      </div>

      {/*
        The handle is a SIBLING of the clipped image wrapper, not a child of
        it — centered on the seam, it overhangs both sides by design, and if
        it lived inside the `overflow-hidden` wrapper that overhang would get
        sliced off right at value=0 or value=100 (the two positions where it
        sits exactly on the rounded edge). Keeping the clip and the handle in
        separate boxes means the rounded corners still crop the photos
        without ever cropping the thing you're meant to grab.
      */}
      <div
        ref={trackRef}
        onPointerDown={onTrackPointerDown}
        className="relative aspect-[4/5] w-full touch-none select-none sm:aspect-[5/4]"
      >
        <div className="absolute inset-0 overflow-hidden rounded-2xl bg-[#1A1A20]">
          {/* base layer: seller's photo, full frame */}
          <Image
            src={`https://images.unsplash.com/${HERO_ITEM.sellerPhoto}?auto=format&fit=crop&w=1000&q=70`}
            alt={HERO_ITEM.sellerAlt}
            fill
            sizes="(min-width: 1024px) 480px, 90vw"
            className="object-cover"
            priority
          />

          {/* top layer: inspection photo, clipped to the revealed width */}
          <div
            className="absolute inset-0"
            style={{ clipPath: `inset(0 ${100 - value}% 0 0)` }}
          >
            <Image
              src={`https://images.unsplash.com/${HERO_ITEM.inspectionPhoto}?auto=format&fit=crop&w=1000&q=70`}
              alt={HERO_ITEM.inspectionAlt}
              fill
              sizes="(min-width: 1024px) 480px, 90vw"
              className="object-cover"
            />
          </div>

          {/* vertical seam line, purely decorative */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 w-px bg-white/70"
            style={{ left: `${value}%` }}
          />
        </div>

        {/* draggable handle + accessible slider */}
        <div
          role="slider"
          tabIndex={0}
          aria-label="Reveal position between the seller's listing photo and repick's inspection photo"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={value}
          aria-valuetext={`${value}% inspection photo revealed`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={onKeyDown}
          className={cx(
            "absolute top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full border border-white/20 bg-[#0B0B0F] text-white shadow-[0_6px_20px_rgba(0,0,0,0.45)]",
            focusRing,
          )}
          style={{ left: `${value}%` }}
        >
          <motion.span
            className="flex h-full w-full items-center justify-center"
            whileTap={reduced ? undefined : { scale: 0.9 }}
          >
            <ChevronsLeftRight className="h-4 w-4" aria-hidden strokeWidth={2.25} />
          </motion.span>
        </div>
      </div>
    </div>
  );
}
