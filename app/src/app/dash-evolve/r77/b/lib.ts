import type { CSSProperties } from "react";

/**
 * Shared focus-visible treatment for HTML elements. Never combined with
 * `outline-none` (ordering can let it cancel a later `focus-visible:outline`
 * via the shared `--tw-outline-style` variable in Tailwind v4) and never
 * implemented with `ring-*`/`ring-offset-*` (observed to paint fully
 * transparent in some v4 configurations). A real `outline` with an explicit
 * color is the only focus treatment used anywhere on this route for HTML
 * controls. SVG graph nodes use a separately painted focus ring (see
 * Graph.tsx) since `outline` support on SVG shapes is inconsistent.
 */
export const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400";

/** The one allowed display face for this route — wordmark and h1 ONLY. */
export const DISPLAY_STYLE: CSSProperties = { fontFamily: "var(--font-display-wide)" };

export function formatInt(n: number): string {
  return new Intl.NumberFormat("en-US").format(n);
}
