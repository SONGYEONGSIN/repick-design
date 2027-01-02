"use client";

import { useCallback, useRef, type KeyboardEvent, type PointerEvent } from "react";

const MIN = 0;
const MAX = 100;
const START_ANGLE = -135; // degrees, clockwise from 12 o'clock
const SWEEP = 270; // degrees of travel, leaving a 90deg gap at the bottom

function pointOnCircle(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: cx + r * Math.sin(rad), y: cy - r * Math.cos(rad) };
}

function valueToAngle(value: number) {
  return START_ANGLE + (value / (MAX - MIN)) * SWEEP;
}

/**
 * A single rotary knob, dragged or keyed around a 270deg sweep, standing in for a hard
 * pass/fail threshold rather than a blended weight — there is exactly one of these on the
 * page, and it is not a disguised linear range input.
 */
export function Knob({
  value,
  onChange,
  size = 208,
  label,
}: {
  value: number;
  onChange: (value: number) => void;
  size?: number;
  label: string;
}) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const updateFromPoint = useCallback(
    (clientX: number, clientY: number) => {
      const el = wrapperRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = clientX - cx;
      const dy = clientY - cy;
      let angle = (Math.atan2(dx, -dy) * 180) / Math.PI; // 0 = up, clockwise positive

      // Snap the 90deg dead-zone at the bottom to whichever end it's nearer.
      if (angle > 135 && angle <= 180) angle = 135;
      else if (angle < -135 && angle >= -180) angle = -135;
      const clamped = Math.max(START_ANGLE, Math.min(START_ANGLE + SWEEP, angle));

      const next = Math.round(((clamped - START_ANGLE) / SWEEP) * (MAX - MIN) + MIN);
      onChange(Math.max(MIN, Math.min(MAX, next)));
    },
    [onChange]
  );

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromPoint(e.clientX, e.clientY);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    updateFromPoint(e.clientX, e.clientY);
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    dragging.current = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* no-op: capture may already be released */
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    let delta = 0;
    if (e.key === "ArrowUp" || e.key === "ArrowRight") delta = 1;
    else if (e.key === "ArrowDown" || e.key === "ArrowLeft") delta = -1;
    else if (e.key === "PageUp") delta = 10;
    else if (e.key === "PageDown") delta = -10;
    else if (e.key === "Home") {
      e.preventDefault();
      onChange(MIN);
      return;
    } else if (e.key === "End") {
      e.preventDefault();
      onChange(MAX);
      return;
    } else {
      return;
    }
    e.preventDefault();
    onChange(Math.max(MIN, Math.min(MAX, value + delta)));
  };

  const r = 80;
  const cx = 100;
  const cy = 100;
  const trackStart = pointOnCircle(cx, cy, r, START_ANGLE);
  const trackEnd = pointOnCircle(cx, cy, r, START_ANGLE + SWEEP);
  const trackPath = `M ${trackStart.x} ${trackStart.y} A ${r} ${r} 0 1 1 ${trackEnd.x} ${trackEnd.y}`;

  const valueAngle = valueToAngle(value);
  const progressEnd = pointOnCircle(cx, cy, r, valueAngle);
  const span = valueAngle - START_ANGLE;
  const largeArc = span > 180 ? 1 : 0;
  const progressPath =
    value > MIN
      ? `M ${trackStart.x} ${trackStart.y} A ${r} ${r} 0 ${largeArc} 1 ${progressEnd.x} ${progressEnd.y}`
      : "";

  return (
    <div className="flex flex-col items-center gap-3">
      <div ref={wrapperRef} className="relative select-none" style={{ width: size, height: size }}>
        <svg viewBox="0 0 200 200" className="h-full w-full" aria-hidden="true">
          <path d={trackPath} fill="none" stroke="#27272a" strokeWidth={14} strokeLinecap="round" />
          {progressPath && (
            <path d={progressPath} fill="none" stroke="#B45309" strokeWidth={14} strokeLinecap="round" />
          )}
          <circle cx={progressEnd.x} cy={progressEnd.y} r={9} fill="#0B0B0F" stroke="#FBBF24" strokeWidth={3} />
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[10px] font-semibold uppercase text-zinc-400" style={{ letterSpacing: "0.16em" }}>
            Floor
          </span>
          <span className="font-sans text-[2.75rem] font-extrabold leading-none text-white">{value}</span>
          <span className="text-[10px] font-semibold text-zinc-400" style={{ letterSpacing: "0.1em" }}>
            / 100 TRUST
          </span>
        </div>
        <div
          role="slider"
          tabIndex={0}
          aria-label={label}
          aria-valuemin={MIN}
          aria-valuemax={MAX}
          aria-valuenow={value}
          aria-valuetext={`${value} out of 100 minimum trust score`}
          aria-orientation="horizontal"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onKeyDown={onKeyDown}
          className="floorline-knob-hit absolute inset-0 cursor-grab rounded-full touch-none active:cursor-grabbing"
        />
      </div>
      <style>{`
        .floorline-knob-hit { outline: none; }
        .floorline-knob-hit:focus-visible {
          outline: 2px solid #FBBF24;
          outline-offset: 5px;
          border-radius: 9999px;
        }
      `}</style>
    </div>
  );
}
