/**
 * Floodmark — route-scoped design tokens (r86 / candidate c).
 *
 * THEME: dark product surface. zinc-950 canvas, zinc-900 panels, hairline borders at white/10.
 * ACCENT: rose, single hue, no secondary accent color anywhere on the page. Rose is reserved for
 * one meaning only — "this payout deviated from the expected margin/fee calculation" — so it never
 * competes with itself as a generic brand color. Status states that are *not* about an anomaly's
 * dollar deviation (open / investigating / resolved) are told apart by icon + weight + copy, not by
 * inventing a second hue, per the round's "single-accent only" constraint.
 * TYPEFACE: no --font-display-* override this round — Pretendard (`--font-sans`) end to end,
 * including the hero figure and the wordmark. Hierarchy comes from size, tracking and weight.
 */

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export function r2(n: number): number {
  return Math.round(n * 100) / 100;
}

export const APP_BG = "bg-zinc-950";
export const PANEL_BG = "bg-zinc-900";
export const BORDER = "border-white/10";
export const CARD = "rounded-2xl border border-white/10 bg-zinc-900 shadow-sm shadow-black/30";
export const SURFACE_INSET = "bg-white/[0.04]";

export const TEXT_PRIMARY = "text-zinc-50";
export const TEXT_SECONDARY = "text-zinc-300";
export const TEXT_AUX = "text-zinc-400"; // dark-theme secondary-text floor — never go below this.

export const NUM = "tabular-nums [font-feature-settings:'tnum']";

// Verified against zinc-950/zinc-900 near-black surfaces (contrast computed by hand, not assumed):
// rose-300 (~11:1) and rose-400 (~7.6:1) both clear the 4.5:1 body-text floor by a wide margin.
export const ACCENT_TEXT = "text-rose-300";
export const ACCENT_TEXT_STRONG = "text-rose-400";
export const ACCENT_BORDER = "border-rose-500/30";
export const ACCENT_SURFACE = "bg-rose-500/10";
export const ACCENT_SOLID = "bg-rose-600 text-white hover:bg-rose-500";

export const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400";
export const FOCUS_INSET = "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-rose-400";

export const TRANSITION = "transition-colors duration-150 ease-out motion-reduce:transition-none";
export const TRANSITION_TRANSFORM = "transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none motion-reduce:transform-none";

export const HOVER_BG = "hover:bg-white/[0.06]";
export const HOVER_ROW = "hover:bg-white/[0.035]";
