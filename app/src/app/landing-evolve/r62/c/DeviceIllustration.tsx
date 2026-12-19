"use client";

import type { ConditionBlend } from "./conditionBlend";
import { WEAR_MARKS } from "./conditionBlend";

/**
 * Deterministic SVG device illustration. Every wear layer's opacity comes
 * straight from `blend` (itself the output of the one shared
 * `getConditionBlend` interpolation) — nothing here re-derives a value.
 *
 * `viewBox="0 0 300 120"` keeps the rendered height at 120/300 = 0.40× the
 * rendered width, inside the ~0.33–0.43 budget so this illustration stays
 * compact at 390px width instead of competing with the proof cards for
 * mobile fold space.
 */
export function DeviceIllustration({ blend }: { blend: ConditionBlend }) {
  return (
    <svg
      viewBox="0 0 300 120"
      aria-hidden="true"
      focusable="false"
      className="h-auto w-full"
      preserveAspectRatio="xMidYMid meet"
    >
      {/* Phone body */}
      <rect x={84} y={8} width={132} height={104} rx={16} fill="#ffffff" stroke="#d4d4d8" strokeWidth={2} />
      {/* Notch */}
      <rect x={132} y={14} width={36} height={6} rx={3} fill="#e4e4e7" />
      {/* Home indicator */}
      <rect x={132} y={104} width={36} height={5} rx={2.5} fill="#e4e4e7" />

      {/* Screen */}
      <rect x={94} y={30} width={112} height={68} rx={10} fill="#fafafa" />

      {/* Continuous matte haze — simulates a scratched finish, opacity lerps with the slider.
          transition-opacity animates only `opacity` and is gated off for reduced motion. */}
      <rect
        x={94}
        y={30}
        width={112}
        height={68}
        rx={10}
        fill="#a1a1aa"
        opacity={blend.hazeOpacity}
        className="motion-reduce:transition-none transition-opacity duration-150"
      />

      {/* Deterministic wear marks, each a continuous ramp between its own [from, to] range.
          The transition class sits on each path (the element whose own `opacity` actually
          changes), not on the group — a group's own opacity never moves, so a transition
          declared only there would animate nothing. */}
      <g stroke="#52525b" strokeLinecap="round" fill="none">
        <path
          d="M100.00,38.00 L113.00,47.00"
          strokeWidth={1.5}
          opacity={blend.markOpacity[WEAR_MARKS[0].id]}
          className="motion-reduce:transition-none transition-opacity duration-150"
        />
        <path
          d="M100.00,52.00 L158.00,80.00"
          strokeWidth={1.5}
          opacity={blend.markOpacity[WEAR_MARKS[1].id]}
          className="motion-reduce:transition-none transition-opacity duration-150"
        />
        <path
          d="M104.00,90.00 L150.00,92.00"
          strokeWidth={1.5}
          opacity={blend.markOpacity[WEAR_MARKS[2].id]}
          className="motion-reduce:transition-none transition-opacity duration-150"
        />
        <path
          d="M184.00,36.00 Q195.00,42.00 187.00,50.00"
          strokeWidth={1.5}
          opacity={blend.markOpacity[WEAR_MARKS[3].id]}
          className="motion-reduce:transition-none transition-opacity duration-150"
        />
        <path
          d="M100.00,86.00 L112.00,94.00"
          strokeWidth={1.3}
          opacity={blend.markOpacity[WEAR_MARKS[4].id]}
          className="motion-reduce:transition-none transition-opacity duration-150"
        />
        <path
          d="M112.00,86.00 L100.00,94.00"
          strokeWidth={1.3}
          opacity={blend.markOpacity[WEAR_MARKS[4].id]}
          className="motion-reduce:transition-none transition-opacity duration-150"
        />
      </g>

      {/* Corner wear shading — single opacity, continuous in the slider value */}
      <g fill="#18181b">
        <circle
          cx={102}
          cy={38}
          r={9}
          opacity={blend.cornerOpacity}
          className="motion-reduce:transition-none transition-opacity duration-150"
        />
        <circle
          cx={198}
          cy={38}
          r={9}
          opacity={blend.cornerOpacity}
          className="motion-reduce:transition-none transition-opacity duration-150"
        />
        <circle
          cx={102}
          cy={90}
          r={9}
          opacity={blend.cornerOpacity}
          className="motion-reduce:transition-none transition-opacity duration-150"
        />
        <circle
          cx={198}
          cy={90}
          r={9}
          opacity={blend.cornerOpacity}
          className="motion-reduce:transition-none transition-opacity duration-150"
        />
      </g>
    </svg>
  );
}
