import type { CSSProperties } from "react";

/**
 * Shared focus-visible treatment. Never paired with `outline-none` on the
 * same element (the two can cancel via Tailwind v4's shared outline-style
 * variable) and never implemented with `ring-*`/`ring-offset-*` (observed
 * fully transparent in this setup). A real `outline` with an explicit color
 * is the only focus treatment used anywhere on this route.
 */
export const FOCUS_RING = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400";

/** The single allowed display face for this route — wordmark + h1 only. */
export const DISPLAY_STYLE: CSSProperties = { fontFamily: "var(--font-display-wide)" };

export function formatInt(n: number): string {
  return new Intl.NumberFormat("en-US").format(n);
}

export function formatSigned(n: number): string {
  const formatted = new Intl.NumberFormat("en-US").format(Math.abs(n));
  return n >= 0 ? `+${formatted}` : `-${formatted}`;
}

export function average(values: number[]): number {
  if (values.length === 0) return 0;
  return Math.round(values.reduce((sum, v) => sum + v, 0) / values.length);
}

/** Minutes → short "1h 14m" / "38m" label, used only for ephemeral,
 * non-persisted column-header dwell tooltips. */
export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours}h` : `${hours}h ${rest}m`;
}
