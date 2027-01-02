"use client";

import { ROSE } from "./tokens";

/**
 * Horizontal read-out of `TierlineState.probability`. It never tracks its own copy of the number
 * — the fill width and the printed percentage are the same prop, so there is nothing here that
 * could disagree with the tier ladder sitting underneath it.
 */
export function ProbabilityBar({ probability }: { probability: number }) {
  const clamped = Math.min(100, Math.max(0, probability));

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-[12px] font-semibold uppercase tracking-[0.16em] text-zinc-400">
          Standby win probability
        </span>
        <span className="text-xl font-extrabold tabular-nums text-white">{clamped}%</span>
      </div>
      <div
        role="img"
        aria-label={`${clamped} percent estimated chance of winning the standby call at this bid`}
        className="mt-2 h-3 overflow-hidden rounded-full bg-zinc-800"
      >
        <div
          className="h-full rounded-full transition-[width] duration-200 ease-out"
          style={{ width: `${clamped}%`, backgroundColor: ROSE }}
        />
      </div>
      <p className="mt-1.5 text-[11px] text-zinc-400">
        From two prior outlet cycles of comparable Grade A-/B+ bodies — not a live average, a
        fixed reference curve.
      </p>
    </div>
  );
}
