import type { CSSProperties } from "react";

/**
 * Shared focus-visible treatment — a real `outline` with an explicit opaque
 * color, never `ring-*`/`ring-offset-*` (those have been observed to resolve
 * to a transparent color in some Tailwind v4 configurations) and never paired
 * with an `outline-none` on the same element (which can cancel it through the
 * shared `--tw-outline-style` custom property). Amber-400 reads clearly on
 * every dark surface this route uses, including the brightest heatmap cells.
 */
export const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400";

/** The one allowed display face for this route — wordmark + h1 only. Body
 * copy, labels, numbers-in-cells and everything else stays on Pretendard
 * (the untouched global default). Never combined with another display face. */
export const DISPLAY_STYLE: CSSProperties = { fontFamily: "var(--font-display-mono)" };

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function formatPct(n: number): string {
  return `${n}%`;
}

export function formatPct1(n: number): string {
  return `${n.toFixed(1)}%`;
}

/**
 * Severity ramp for the heatmap's color-intensity encoding. Deliberately
 * NOT a pure amber ramp end-to-end — per the brief, amber is the accent used
 * "sparingly...for the intensity ramp's high end", so idle/low/moderate cells
 * stay neutral zinc and only the top three bands (elevated and up) move into
 * amber, increasing in saturation as the band rises. Text color per band is
 * chosen so every band clears AA contrast against its own background,
 * including the brightest band (amber-500), which switches to dark text.
 */
export interface BucketMeta {
  name: string;
  shortName: string;
  bg: string;
  text: string;
  swatch: string;
  /** Lower inclusive bound of this band, 0-100. */
  min: number;
}

export const BUCKETS: BucketMeta[] = [
  { name: "Idle", shortName: "Idle", bg: "bg-zinc-900", text: "text-zinc-400", swatch: "bg-zinc-900 border border-white/10", min: 0 },
  { name: "Low", shortName: "Low", bg: "bg-zinc-800", text: "text-zinc-200", swatch: "bg-zinc-800", min: 15 },
  { name: "Moderate", shortName: "Mod.", bg: "bg-zinc-700", text: "text-zinc-100", swatch: "bg-zinc-700", min: 30 },
  { name: "Elevated", shortName: "Elev.", bg: "bg-zinc-600", text: "text-zinc-50", swatch: "bg-zinc-600", min: 45 },
  { name: "High", shortName: "High", bg: "bg-amber-900", text: "text-amber-100", swatch: "bg-amber-900", min: 60 },
  { name: "Very high", shortName: "V.high", bg: "bg-amber-700", text: "text-zinc-50", swatch: "bg-amber-700", min: 75 },
  { name: "Critical", shortName: "Crit.", bg: "bg-amber-500", text: "text-zinc-900", swatch: "bg-amber-500", min: 88 },
];

export function getBucketIndex(value: number): number {
  for (let i = BUCKETS.length - 1; i >= 0; i -= 1) {
    if (value >= BUCKETS[i].min) return i;
  }
  return 0;
}

export function getBucket(value: number): BucketMeta {
  return BUCKETS[getBucketIndex(value)];
}
