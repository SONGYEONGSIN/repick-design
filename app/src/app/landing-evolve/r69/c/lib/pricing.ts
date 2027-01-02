// Pure, deterministic derivations shared by every section that echoes the live estimate.
// Lifted once (see _components/LandingExperience.tsx) and threaded down as props so the hero,
// the value section, and the closing CTA can never drift from one another.

import { AXES, type AxisId, BATCH_BASELINE, CLEAN_ANCHOR } from "./data";

export function averageOf(values: Record<AxisId, number>): number {
  const sum = AXES.reduce((total, axis) => total + values[axis.id], 0);
  return sum / AXES.length;
}

export const BASELINE_AVERAGE = averageOf(BATCH_BASELINE);

// avg 1..4 -> 58%..100% of the clean-ceiling anchor. A heavy-wear-everywhere unit still clears
// at a floor, not zero; an all-A unit clears at the ceiling.
export function percentOfAnchor(avg: number): number {
  const pct = 58 + (avg - 1) * (42 / 3);
  return Math.min(100, Math.max(0, pct));
}

export function priceFromAverage(avg: number): number {
  const raw = (CLEAN_ANCHOR * percentOfAnchor(avg)) / 100;
  return Math.round(raw / 5) * 5;
}

// Stylized percentile, not a statistical one: centered on the batch average (50th), ±40
// percentile points per full ladder-point of distance, clamped to a believable 1–99 band.
export function percentileFromAverage(avg: number): number {
  const delta = avg - BASELINE_AVERAGE;
  return Math.min(99, Math.max(1, Math.round(50 + delta * 40)));
}

export function deltaPctFromAverage(avg: number): number {
  return Math.round(((avg - BASELINE_AVERAGE) / BASELINE_AVERAGE) * 100);
}

export const BASELINE_PRICE = priceFromAverage(BASELINE_AVERAGE);
