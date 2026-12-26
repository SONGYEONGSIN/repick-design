/**
 * Veridex — route-scoped design tokens (r80 / candidate b).
 *
 * THEME: dark, product-grade (n8n/Coinbase register). zinc-950 app ground, zinc-900
 * panels, hairline borders at white/10, text floors at zinc-50 / zinc-400 (never
 * dimmer — the dark-theme contrast floor this catalog enforces).
 *
 * ACCENT: a single teal, #14B8A6, used only for the primary action, the active nav
 * pill, focus rings and the one dominant chart's bars. Status/SLA semantics (pending
 * / escalated / disputed) intentionally use their own rose/amber/zinc vocabulary,
 * always paired with an icon + text label — never color alone — so the single-accent
 * rule for *chrome* still holds while status stays legible at a glance.
 *
 * CONTRAST MATH (hand-computed, WCAG relative-luminance formula, both directions):
 *   white (#FFFFFF) on #14B8A6 fill   -> 2.49:1   FAILS AA (needs 4.5:1 normal text)
 *   ink   (#09090B) on #14B8A6 fill   -> 7.99:1   PASSES AA (and AAA)
 *   #14B8A6 used as TEXT on #09090B bg -> 7.99:1   PASSES AA
 *   zinc-400 (#A1A1AA) on #09090B bg  -> 7.76:1   PASSES AA (confirms the dark floor)
 * Decision: every solid teal fill (primary button, the chart's bars, filled badges)
 * carries #09090B ink text/icons, never white — white-on-fill was checked and
 * rejected because it fails AA outright, not by a hair.
 */

export function cls(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export const ACCENT_HEX = "#14B8A6";
export const ACCENT_INK_HEX = "#09090B";

export const APP_BG = "bg-zinc-950";
export const PANEL_BG = "bg-zinc-900";
export const HAIRLINE = "border-white/10";
export const SURFACE_SOFT = "bg-white/[0.04]";
export const CARD = "rounded-2xl border border-white/10 bg-zinc-900 shadow-sm shadow-black/20";

export const INK_PRIMARY = "text-zinc-50";
export const INK_SECONDARY = "text-zinc-300";
// Dark-floor text: never -500/-600. Both aliases pin to the same floor on purpose.
export const INK_FAINT = "text-zinc-400";
export const INK_QUIET = "text-zinc-400";

export const NUM = "tabular-nums [font-feature-settings:'tnum']";

export const ACCENT_TEXT = "text-[#14B8A6]";
export const ACCENT_SOLID = "bg-[#14B8A6] text-[#09090B] hover:bg-[#1bcbb8] active:bg-[#109688]";
export const ACCENT_SUBTLE = "border border-[#14B8A6]/30 bg-[#14B8A6]/10 text-[#14B8A6]";
export const ACCENT_BAR = "bg-[#14B8A6]";

export const HOVER_SURFACE = "hover:bg-white/[0.06] active:bg-white/10";
export const HOVER_ROW = "hover:bg-white/[0.045]";
export const MOTION = "transition-colors duration-150 motion-reduce:transition-none";
export const MOTION_T = "transition-transform duration-200 ease-out motion-reduce:transition-none";

// The only verified-safe focus idiom in this Tailwind v4 build: a real `outline`
// painted directly on the focused element, never preceded by `outline-none` and
// never relying on `ring`/`ring-offset` alone (both render fully transparent here).
export const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#14B8A6]";

export type QueueStatus = "pending" | "escalated" | "disputed";
export const STATUS_BADGE: Record<QueueStatus, string> = {
  pending: "border-white/10 bg-white/[0.04] text-zinc-300",
  escalated: "border-amber-400/30 bg-amber-400/10 text-amber-300",
  disputed: "border-rose-400/30 bg-rose-400/10 text-rose-300",
};
export const STATUS_LABEL: Record<QueueStatus, string> = {
  pending: "Pending",
  escalated: "Escalated",
  disputed: "Disputed",
};

export type DeltaBucket = -2 | -1 | 1 | 2;
export const BUCKET_LABEL: Record<DeltaBucket, string> = {
  [-2]: "Major under-grade",
  [-1]: "Minor under-grade",
  [1]: "Minor over-grade",
  [2]: "Major over-grade",
};
export const BUCKET_HINT: Record<DeltaBucket, string> = {
  [-2]: "AI graded two or more steps below the verified condition",
  [-1]: "AI graded one step below the verified condition",
  [1]: "AI graded one step above the verified condition",
  [2]: "AI graded two or more steps above the verified condition",
};
