"use client";

interface TrustDialProps {
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (next: number) => void;
}

/**
 * A single native `<input type="range">` — the one control on the whole route that changes the
 * weighted blend. Keyboard reachability, touch dragging and screen-reader value announcements all
 * come from the browser; the only custom work is the visual fill and a focus ring that is verified
 * to actually paint (an `outline` utility bound to `:focus-visible` via `has-[]`, never a `ring`
 * utility, since Tailwind v4's `ring`/`ring-offset` combo can render at zero alpha).
 */
export function TrustDial({ value, min, max, step, onChange }: TrustDialProps) {
  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div className="w-full">
      <div
        className="relative h-6 w-full rounded-full has-[input:focus-visible]:outline has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-4 has-[input:focus-visible]:outline-[#FBBF24]"
      >
        <div className="pointer-events-none absolute left-0 right-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-white/10" />
        <div
          className="pointer-events-none absolute left-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[#B45309]"
          style={{ width: `${pct}%` }}
        />
        <input
          type="range"
          aria-label="Trust dial: how much weight repick's inspection gets, versus the seller's own description"
          aria-valuetext={`${value} percent repick's inspection, ${100 - value} percent seller's word`}
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className={
            "absolute inset-0 h-full w-full cursor-pointer appearance-none bg-transparent " +
            "[&::-webkit-slider-runnable-track]:bg-transparent [&::-moz-range-track]:bg-transparent " +
            "[&::-webkit-slider-thumb]:h-6 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:appearance-none " +
            "[&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 " +
            "[&::-webkit-slider-thumb]:border-[#0B0B0F] [&::-webkit-slider-thumb]:bg-[#FBBF24] " +
            "[&::-moz-range-thumb]:h-6 [&::-moz-range-thumb]:w-6 [&::-moz-range-thumb]:appearance-none " +
            "[&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 " +
            "[&::-moz-range-thumb]:border-[#0B0B0F] [&::-moz-range-thumb]:bg-[#FBBF24]"
          }
        />
      </div>
      <div className="mt-2 flex justify-between text-[11px] font-normal tracking-[0.02em] text-[#A1A1AA]">
        <span>Only the seller&rsquo;s word</span>
        <span>Only repick&rsquo;s inspection</span>
      </div>
    </div>
  );
}
