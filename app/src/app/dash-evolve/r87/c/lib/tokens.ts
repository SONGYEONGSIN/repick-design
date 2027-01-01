/**
 * Payrail — route-scoped design tokens (r87 / candidate c).
 *
 * THEME: real light. Pure `bg-white` canvas with a `zinc-50` page backdrop, white cards on
 * `border-zinc-200` hairlines + `shadow-sm` — no cream/paper tint anywhere, no skeuomorphic
 * decoration (no stamps, crop marks, ledger-paper texture). Polish comes from the component
 * system (one radius, one border weight, one shadow) repeated exactly everywhere.
 *
 * ACCENT: indigo, single hue, reserved for "this is the one number/action that matters" —
 * the hero figure, the primary nav pill, the primary button, and status-positive signals.
 * Indigo was picked specifically because it is under-represented in the recent catalog
 * (orange/teal/rose/cyan/sky have all shipped multiple times) and it reads as calm/fintech
 * rather than alarm-colored, which matters for a reconciliation tool nobody should dread
 * opening. Contrast math (WCAG relative-luminance formula, by hand):
 *   - indigo-600 #4F46E5 text on white:      L=0.1170  → contrast 6.29:1  (passes body ≥4.5:1)
 *   - white text on indigo-600 #4F46E5 fill: same pair → contrast 6.29:1  (passes ≥4.5:1)
 *   - indigo-700 #4338CA text on indigo-50 #EEF2FF fill (badges): L=0.0828 vs L=0.8894
 *     → contrast 7.07:1 (passes ≥4.5:1 with large margin)
 *   - zinc-500 #71717A text on white: L=0.1673 → contrast 4.83:1 (passes ≥4.5:1; this is the
 *     floor — nothing on this page goes lighter than zinc-500 for text that carries meaning)
 *   - zinc-600 #52525B text on white: ≈7.5:1, zinc-900 #18181B on white: ≈16.1:1 (both well clear)
 * Status semantics never rely on hue alone: every badge pairs color with an icon + label text.
 */

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export function r2(n: number): number {
  return Math.round(n * 100) / 100;
}

// --- Surfaces -----------------------------------------------------------------------------
export const PAGE_BG = "bg-zinc-50";
export const CARD = "rounded-2xl border border-zinc-200 bg-white shadow-sm";
export const SURFACE_INSET = "bg-zinc-50";
export const BORDER = "border-zinc-200";

// --- Text ----------------------------------------------------------------------------------
export const TEXT_PRIMARY = "text-zinc-900";
export const TEXT_SECONDARY = "text-zinc-600";
export const TEXT_AUX = "text-zinc-500"; // floor — never go lighter for text that carries meaning.

export const NUM = "tabular-nums [font-feature-settings:'tnum']";

// --- Accent (indigo, one hue only) ----------------------------------------------------------
export const ACCENT_TEXT = "text-indigo-600";
export const ACCENT_TEXT_STRONG = "text-indigo-700";
export const ACCENT_BORDER = "border-indigo-200";
export const ACCENT_SURFACE = "bg-indigo-50";
export const ACCENT_SOLID = "bg-indigo-600 text-white hover:bg-indigo-500";

// --- Status (icon + label always accompany color; these are fills for badges only) ---------
export const STATUS_SETTLED = "bg-emerald-50 text-emerald-700 border-emerald-200";
export const STATUS_PENDING = "bg-amber-50 text-amber-800 border-amber-200";
export const STATUS_DISPUTED = "bg-rose-50 text-rose-700 border-rose-200";

// --- Focus (never bare `ring`/`ring-offset`, never preceded by outline-none) ----------------
export const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600";
export const FOCUS_INSET = "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-indigo-600";

export const TRANSITION = "transition-colors duration-150 ease-out motion-reduce:transition-none";
export const TRANSITION_TRANSFORM = "transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none motion-reduce:transform-none";

export const HOVER_BG = "hover:bg-zinc-100";
export const HOVER_ROW = "hover:bg-zinc-50";
