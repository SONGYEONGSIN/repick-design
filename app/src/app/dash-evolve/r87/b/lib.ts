import type { CSSProperties } from "react";

/**
 * Shared focus-visible treatment for every interactive HTML element on this
 * route. Never paired with `outline-none` (that can cancel a later
 * `focus-visible:outline` through the shared `--tw-outline-style` variable
 * in this Tailwind v4 setup) and never implemented with bare `ring-*` /
 * `ring-offset-*` utilities (observed to paint fully transparent here). A
 * real `outline` with an explicit color is the only focus treatment used
 * for HTML controls. The chart's SVG bucket targets paint their own focus
 * ring directly in markup (see SignalChart.tsx) since `outline` support on
 * SVG shapes is inconsistent across browsers.
 */
export const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400";

/** The one allowed display face used on this route — wordmark + h1 only. */
export const DISPLAY_STYLE: CSSProperties = { fontFamily: "var(--font-display-mono)" };

export function formatInt(n: number): string {
  return new Intl.NumberFormat("en-US").format(n);
}

export function formatPct(n: number): string {
  return `${n}%`;
}
