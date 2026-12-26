"use client";

import { useId, useRef } from "react";
import { ACCENT, FG, FOCUS_RING, MUTED, STAT_LABEL, SURFACE_TINT } from "./tokens";
import { round2 } from "./model";

export interface RangeBrushProps {
  idPrefix: string;
  label: string;
  min: number;
  max: number;
  step: number;
  minGap: number;
  value: readonly [number, number];
  onChange: (next: [number, number]) => void;
  formatValue: (n: number) => string;
}

function roundToStep(n: number, step: number): number {
  return Math.round(n / step) * step;
}

function pctFor(value: number, min: number, max: number): number {
  const span = max - min || 1;
  return round2(((value - min) / span) * 100);
}

/**
 * A genuinely two-handle, continuous interval brush — never collapsed to a single-point slider.
 * Both handles are real `role="slider"` buttons, each independently draggable (pointer events)
 * and independently steppable (arrow keys / Page Up-Down / Home / End), with a 28x28px tap target
 * — comfortably over the 24x24px accessibility floor even though the visual track is thin.
 */
export function RangeBrush({ idPrefix, label, min, max, step, minGap, value, onChange, formatValue }: RangeBrushProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef<"lo" | "hi" | null>(null);
  const instructionsId = useId();

  const [lo, hi] = value;

  function valueFromClientX(clientX: number): number {
    const el = trackRef.current;
    if (!el) return min;
    const r = el.getBoundingClientRect();
    if (r.width === 0) return min;
    const pct = Math.min(1, Math.max(0, (clientX - r.left) / r.width));
    const raw = min + pct * (max - min);
    return roundToStep(raw, step);
  }

  function moveHandle(which: "lo" | "hi", raw: number) {
    const clamped = Math.min(max, Math.max(min, raw));
    if (which === "lo") {
      onChange([Math.max(min, Math.min(clamped, hi - minGap)), hi]);
    } else {
      onChange([lo, Math.min(max, Math.max(clamped, lo + minGap))]);
    }
  }

  function endDrag() {
    draggingRef.current = null;
  }
  function onPointerDownLo(e: React.PointerEvent<HTMLButtonElement>) {
    draggingRef.current = "lo";
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function onPointerDownHi(e: React.PointerEvent<HTMLButtonElement>) {
    draggingRef.current = "hi";
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function onPointerMoveLo(e: React.PointerEvent<HTMLButtonElement>) {
    if (draggingRef.current !== "lo") return;
    moveHandle("lo", valueFromClientX(e.clientX));
  }
  function onPointerMoveHi(e: React.PointerEvent<HTMLButtonElement>) {
    if (draggingRef.current !== "hi") return;
    moveHandle("hi", valueFromClientX(e.clientX));
  }

  function stepFor(current: number, key: string): number | null {
    const bigStep = step * 5;
    switch (key) {
      case "ArrowLeft":
      case "ArrowDown":
        return current - step;
      case "ArrowRight":
      case "ArrowUp":
        return current + step;
      case "PageDown":
        return current - bigStep;
      case "PageUp":
        return current + bigStep;
      case "Home":
        return min;
      case "End":
        return max;
      default:
        return null;
    }
  }
  function onKeyDownLo(e: React.KeyboardEvent<HTMLButtonElement>) {
    const next = stepFor(lo, e.key);
    if (next === null) return;
    e.preventDefault();
    moveHandle("lo", next);
  }
  function onKeyDownHi(e: React.KeyboardEvent<HTMLButtonElement>) {
    const next = stepFor(hi, e.key);
    if (next === null) return;
    e.preventDefault();
    moveHandle("hi", next);
  }

  const loPct = pctFor(lo, min, max);
  const hiPct = pctFor(hi, min, max);

  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-2">
        <p id={`${idPrefix}-label`} className={STAT_LABEL} style={{ color: MUTED }}>
          {label}
        </p>
        <p className="text-[13px] font-semibold tabular-nums" style={{ color: FG }}>
          {formatValue(lo)}&ndash;{formatValue(hi)}
        </p>
      </div>

      <p id={instructionsId} className="sr-only">
        Two-handle range for {label}. Tab to reach either handle, then use the arrow keys to move it
        by one step, Page Up or Page Down for a larger step, and Home or End to jump to that
        handle&rsquo;s limit.
      </p>

      <div className="relative mt-3 min-w-0 select-none pb-1 pt-1">
        <div ref={trackRef} className="relative h-1.5 w-full rounded-full" style={{ backgroundColor: SURFACE_TINT }}>
          <div
            aria-hidden="true"
            className="absolute inset-y-0 rounded-full"
            style={{ left: `${loPct}%`, width: `${round2(hiPct - loPct)}%`, backgroundColor: ACCENT }}
          />

          <button
            type="button"
            role="slider"
            aria-orientation="horizontal"
            aria-label={`${label}, lower bound`}
            aria-describedby={instructionsId}
            aria-valuemin={min}
            aria-valuemax={hi - minGap}
            aria-valuenow={lo}
            aria-valuetext={formatValue(lo)}
            onPointerDown={onPointerDownLo}
            onPointerMove={onPointerMoveLo}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onKeyDown={onKeyDownLo}
            style={{ left: `${loPct}%`, backgroundColor: ACCENT }}
            className={`absolute top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 touch-none rounded-full border-2 border-white shadow-[0_1px_4px_rgba(0,0,0,0.25)] ${FOCUS_RING}`}
          />
          <button
            type="button"
            role="slider"
            aria-orientation="horizontal"
            aria-label={`${label}, upper bound`}
            aria-describedby={instructionsId}
            aria-valuemin={lo + minGap}
            aria-valuemax={max}
            aria-valuenow={hi}
            aria-valuetext={formatValue(hi)}
            onPointerDown={onPointerDownHi}
            onPointerMove={onPointerMoveHi}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onKeyDown={onKeyDownHi}
            style={{ left: `${hiPct}%`, backgroundColor: ACCENT }}
            className={`absolute top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 touch-none rounded-full border-2 border-white shadow-[0_1px_4px_rgba(0,0,0,0.25)] ${FOCUS_RING}`}
          />
        </div>
      </div>
    </div>
  );
}
