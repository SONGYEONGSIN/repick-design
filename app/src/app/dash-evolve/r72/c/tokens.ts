/**
 * Baseload — route-scoped design tokens (r72 / candidate c).
 *
 * THEME: light, pure-white (Mercury/Asana/Calendly-grade). bg-white canvas, white cards,
 * zinc-200 hairline borders, shadow-sm. No cream/paper tint anywhere.
 *
 * ACCENT: single sky blue, split by what sits on it, both verified against their literal
 * backgrounds (not against each other):
 *   sky-700 #0369a1 → 5.93:1 on white. Carries TEXT: links, selected-tab text, the chart's
 *     stroke-adjacent value label, primary-button text-on-fill (white-on-sky-700 is also
 *     5.93:1, the same pair read the other way).
 *   sky-600 #0284c7 → 4.10:1 on white, i.e. large/bold-text-only (≥3:1 floor) or decorative.
 *     Used only for the chart line stroke and icon fills that sit beside their own text label,
 *     never for small body text on its own.
 *   sky-50 / sky-100 → tinted selected-row / selected-chip backgrounds. Text on these surfaces
 *     stays sky-700 (contrast only improves on a lighter tint than pure white).
 *
 * Status semantics (active / at-risk / idle) are a second, non-brand color pair, the same way
 * Fathom (r20/b) carried up/down as emerald/rose beside its own blue accent — this is a
 * dashboard-status convention, not a second brand color competing with sky.
 *   emerald-700 #047857 → 5.85:1 on white (active, text-carrying).
 *   rose-700 #be123c → 5.78:1 on white (at-risk, text-carrying).
 *   zinc-500 → idle (muted-but-not-flagged; floor on a near-white surface, verified elsewhere).
 */

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-700";

export const CARD = "rounded-2xl border border-zinc-200 bg-white shadow-sm";
export const BORDER = "border-zinc-200";
export const SURFACE_INSET = "bg-zinc-100";

export const TEXT_PRIMARY = "text-zinc-900";
export const TEXT_SECONDARY = "text-zinc-700";
export const TEXT_AUX = "text-zinc-500";
export const TEXT_ON_INSET = "text-zinc-600"; // floor on any zinc-100-or-darker tinted surface

export const NUM = "tabular-nums [font-feature-settings:'tnum']";

export const ACCENT_TEXT = "text-sky-700";
export const ACCENT_LINE_HEX = "#0284c7";
export const ACCENT_SOLID = "bg-sky-700 text-white hover:bg-sky-800 active:bg-sky-900";
export const ACCENT_SUBTLE = "border border-sky-100 bg-sky-50 text-sky-700";

export const HOVER_ROW = "hover:bg-zinc-50";
export const TRANSITION = "transition-colors duration-150 motion-reduce:transition-none";

export const STATUS_ACTIVE_TEXT = "text-emerald-700";
export const STATUS_RISK_TEXT = "text-rose-700";
export const STATUS_IDLE_TEXT = "text-zinc-500";
export const STATUS_ACTIVE_DOT = "#059669";
export const STATUS_RISK_DOT = "#e11d48";
export const STATUS_IDLE_DOT = "#a1a1aa";
