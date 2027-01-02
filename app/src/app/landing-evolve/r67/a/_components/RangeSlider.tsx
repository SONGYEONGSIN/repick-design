"use client";

import { formatPrice } from "../data";

interface RangeSliderProps {
  min: number;
  max: number;
  step: number;
  value: [number, number];
  onChange: (next: [number, number]) => void;
}

/**
 * A dual-handle range slider built from two native `<input type="range">` elements stacked on one
 * track, not a custom pointer-drag widget. Keyboard reachability, screen-reader value
 * announcements and touch dragging all come from the browser for free; the only custom work is the
 * visual track/fill overlay and keeping the two handles from crossing. `pointer-events-none` on the
 * inputs plus `pointer-events-auto` scoped to the thumb pseudo-element (via Tailwind's `[&::-...]`
 * arbitrary-variant selectors) is what lets clicks land on whichever handle is actually under the
 * cursor, even though both inputs span the full width.
 */
export function RangeSlider({ min, max, step, value, onChange }: RangeSliderProps) {
  const [lo, hi] = value;
  const loPct = ((lo - min) / (max - min)) * 100;
  const hiPct = ((hi - min) / (max - min)) * 100;

  const thumbBase =
    "pointer-events-none absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent " +
    "[&::-webkit-slider-runnable-track]:bg-transparent [&::-moz-range-track]:bg-transparent " +
    "[&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 " +
    "[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full " +
    "[&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-[#0B0B0F] " +
    "[&::-webkit-slider-thumb]:bg-[#FDA4AF] [&::-webkit-slider-thumb]:shadow-[0_0_0_1px_rgba(253,164,175,0.5)] " +
    "[&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-6 [&::-moz-range-thumb]:w-6 " +
    "[&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 " +
    "[&::-moz-range-thumb]:border-[#0B0B0F] [&::-moz-range-thumb]:bg-[#FDA4AF]";

  return (
    <div className="w-full">
      <div className="mb-3 flex items-baseline justify-between">
        <PriceReadout label="Minimum" value={lo} />
        <PriceReadout label="Maximum" value={hi} />
      </div>

      <div
        className="relative h-6 w-full rounded-full has-[input:focus-visible]:outline has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-4 has-[input:focus-visible]:outline-[#FDA4AF]"
      >
        <div className="pointer-events-none absolute left-0 right-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-white/10" />
        <div
          className="pointer-events-none absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[#E11D48]"
          style={{ left: `${loPct}%`, right: `${100 - hiPct}%` }}
        />
        <input
          type="range"
          aria-label="Minimum price"
          min={min}
          max={max}
          step={step}
          value={lo}
          onChange={(e) => {
            const next = Math.min(Number(e.target.value), hi - step);
            onChange([next, hi]);
          }}
          className={thumbBase}
          style={{ zIndex: lo >= hi - step ? 5 : 3 }}
        />
        <input
          type="range"
          aria-label="Maximum price"
          min={min}
          max={max}
          step={step}
          value={hi}
          onChange={(e) => {
            const next = Math.max(Number(e.target.value), lo + step);
            onChange([lo, next]);
          }}
          className={thumbBase}
          style={{ zIndex: 4 }}
        />
      </div>

      <div className="mt-2 flex justify-between text-[11px] font-normal tracking-[0.02em] text-[#A1A1AA]">
        <span>{formatPrice(min)}</span>
        <span>{formatPrice(max)}</span>
      </div>
    </div>
  );
}

function PriceReadout({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">{label}</p>
      <p
        style={{ fontFamily: "var(--font-display-wide)" }}
        className="text-[clamp(1.5rem,4vw,2.1rem)] font-extrabold leading-none tracking-[0.12em] text-white"
      >
        {formatPrice(value)}
      </p>
    </div>
  );
}
