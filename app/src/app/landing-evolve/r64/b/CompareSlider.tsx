"use client";

import { useId, useState } from "react";
import Image from "next/image";
import type { ConditionMatch } from "./conditionMatch";

/**
 * The drag divider. A single native `<input type="range">` fills the whole
 * photo frame — not a tiny separate track below it — so dragging *anywhere*
 * on the photo (mouse, touch or pen) repositions it, and the browser's own
 * range-input keyboard handling (Arrow keys, Home, End, Page Up/Down) comes
 * free with it. The visible vertical line + grip are a decorative overlay
 * rendered from the exact same `value` the input holds, so there is no
 * second source of truth and no lag between drag and reveal.
 *
 * The input keeps a real, visible `outline` on `:focus-visible` (never
 * `outline-none`) drawn with a negative offset so the rounded, overflow
 * -hidden frame can't clip it.
 *
 * `match` is computed once by the parent from `getConditionMatch(value)`
 * and passed straight through — this component never recomputes a second
 * copy of the score, grade or price.
 */
export function CompareSlider({
  value,
  onChange,
  match,
  sellerImage,
  inspectionImage,
}: {
  value: number;
  onChange: (next: number) => void;
  match: ConditionMatch;
  sellerImage: { src: string; alt: string };
  inspectionImage: { src: string; alt: string };
}) {
  const sliderId = useId();
  const liveId = useId();
  const [touched, setTouched] = useState(false);
  const pct = Number(value.toFixed(1));

  function handleChange(next: number) {
    setTouched(true);
    onChange(next);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    // The native range input already handles Arrow/Home/End/PageUp/Down —
    // this only exists to flip `touched` so the "drag to compare" hint
    // disappears on a keyboard-only interaction too.
    if (
      e.key === "ArrowLeft" ||
      e.key === "ArrowRight" ||
      e.key === "Home" ||
      e.key === "End" ||
      e.key === "PageUp" ||
      e.key === "PageDown"
    ) {
      setTouched(true);
    }
  }

  return (
    <div className="min-w-0">
      <div className="relative aspect-[16/11] w-full min-w-0 touch-pan-y select-none overflow-hidden rounded-xl bg-[#17161d] lg:aspect-[4/3]">
        {/* Seller's listing photo — always the full base layer. */}
        <Image
          src={sellerImage.src}
          alt={sellerImage.alt}
          fill
          priority
          sizes="(min-width: 1024px) 560px, 100vw"
          className="object-cover"
        />

        {/* repick's inspection photo — clipped to the left `pct`% of the frame. */}
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - pct}% 0 0)` }}
        >
          <Image
            src={inspectionImage.src}
            alt={inspectionImage.alt}
            fill
            sizes="(min-width: 1024px) 560px, 100vw"
            className="object-cover"
          />
        </div>

        {/* Decorative divider line + grip — purely visual, aria-hidden; the
            real accessible control is the range input below. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 z-10 w-px -translate-x-1/2 bg-white/80"
          style={{ left: `${pct}%` }}
        >
          <span className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-[#0B0B0F]/85 text-white shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 7L3 12l5 5M16 7l5 5-5 5" />
            </svg>
          </span>
        </div>

        {/* "Drag to compare" hint — solid (not translucent) so its contrast against
            white text never depends on whatever photo pixels sit behind it; fades
            once the divider has moved. Bottom-center, not top-left, so it never
            sits where a failed image's default alt text would flow. */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-full border border-white/15 bg-[#0B0B0F] px-3 py-1 text-[11px] font-semibold text-white transition-opacity duration-300 ${
            touched ? "opacity-0" : "opacity-100"
          }`}
        >
          Drag to compare
        </div>

        {/* The real control: a native range input filling the whole frame. */}
        <input
          id={sliderId}
          type="range"
          min={0}
          max={100}
          step={0.1}
          value={value}
          onChange={(e) => handleChange(Number(e.target.value))}
          onKeyDown={onKeyDown}
          aria-describedby={liveId}
          aria-label="Condition compare divider — seller photo versus repick inspection photo"
          aria-valuetext={`${Math.round(pct)} of 100. ${match.label} Condition match ${match.score} percent.`}
          className="absolute inset-0 z-20 h-full w-full cursor-ew-resize appearance-none bg-transparent outline-offset-[-4px] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-[#B6A6F0] [&::-moz-range-thumb]:h-9 [&::-moz-range-thumb]:w-9 [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-transparent [&::-moz-range-track]:h-full [&::-moz-range-track]:bg-transparent [&::-webkit-slider-runnable-track]:h-full [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:h-9 [&::-webkit-slider-thumb]:w-9 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-transparent"
        />
        <span id={liveId} aria-live="polite" className="sr-only">
          {`Condition match ${match.score} percent. ${match.grade}. ${match.label} Adjusted price ${match.price} dollars.`}
        </span>
      </div>

      <div className="mt-2 flex items-center justify-between gap-2 text-[11px] leading-snug tracking-[0.12em] text-[#A1A1AA]">
        <span>Fig. 01 — left: seller&apos;s photo · right: repick inspection</span>
        <span className="tabular-nums">{pct.toFixed(0)}/100</span>
      </div>
    </div>
  );
}
