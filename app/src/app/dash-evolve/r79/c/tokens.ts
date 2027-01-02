/**
 * Crewdeck — route-scoped design tokens (r79 / candidate c).
 *
 * THEME: dark, refined product dark (n8n/Coinbase register). zinc-950 app ground,
 * zinc-900 cards, hairline borders at white/10, text zinc-50/zinc-400 — never dimmer
 * than zinc-400 for secondary text (this route's contrast floor on every dark surface,
 * including the tinted status chips below).
 *
 * ACCENT: single true accent hue — violet — used only for selection/active/focus/
 * primary-action states. Status and priority semantics (unassigned/dispatched/urgent/
 * completed, etc.) intentionally use a *different* set of hues (amber/sky/indigo/
 * emerald/rose) so violet never has to double as both brand accent and status meaning.
 * Every status/priority chip pairs its color with an icon + text label — color is never
 * the only carrier.
 *
 * TYPE: exactly three rendered weights across the whole route — font-normal (400),
 * font-medium (500), font-semibold (600). Nothing in this folder uses font-bold/
 * font-light/font-black. No display-face variable is referenced anywhere, including the
 * wordmark — Pretendard (`--font-sans`) only, per this round's assignment.
 */

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export const ACCENT_HEX = "#8b5cf6"; // violet-500 — used for svg strokes/fills that can't take a tw class
export const ACCENT_HEX_SOFT = "#a78bfa"; // violet-400

export const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400";

export const APP_BG = "bg-zinc-950";
export const PANEL_BG = "bg-zinc-900";
export const SURFACE_INSET = "bg-white/[0.04]";
export const BORDER = "border-white/10";
export const CARD = "rounded-2xl border border-white/10 bg-zinc-900 shadow-sm shadow-black/30";

export const TEXT_PRIMARY = "text-zinc-50";
export const TEXT_SECONDARY = "text-zinc-300";
export const TEXT_MUTED = "text-zinc-400"; // the floor — never dimmer than this on this route
export const TEXT_AUX = "text-zinc-400";

export const NUM = "tabular-nums [font-feature-settings:'tnum']";

export const ACCENT_TEXT = "text-violet-300";
export const ACCENT_SOLID = "bg-violet-600 text-white hover:bg-violet-500 active:bg-violet-700";
export const ACCENT_SUBTLE = "border border-violet-400/30 bg-violet-500/10 text-violet-200";
export const ACCENT_RING = "ring-1 ring-inset ring-violet-400/50";

export const HOVER_BG = "hover:bg-white/[0.06] active:bg-white/[0.1]";
export const HOVER_ROW = "hover:bg-white/[0.045]";
export const TRANSITION = "transition-colors duration-150 motion-reduce:transition-none";
export const TRANSITION_T = "transition-transform duration-200 ease-out motion-reduce:transition-none";
/** Combined transform+background transition as one declaration — stacking two
 * separate `transition-*` utilities on one element is unreliable because both
 * set `transition-property` and only one wins in the generated stylesheet. */
export const TRANSITION_CARD = "transition-[transform,background-color] duration-200 ease-out motion-reduce:transition-none";

export type JobStatus = "unassigned" | "dispatched" | "en_route" | "in_progress" | "completed";
export type Priority = "urgent" | "standard" | "low";

export const STATUS_TONE: Record<JobStatus, string> = {
  unassigned: "border-amber-400/30 bg-amber-500/10 text-amber-200",
  dispatched: "border-sky-400/30 bg-sky-500/10 text-sky-200",
  en_route: "border-blue-400/30 bg-blue-500/10 text-blue-200",
  in_progress: "border-indigo-400/30 bg-indigo-500/10 text-indigo-200",
  completed: "border-emerald-400/30 bg-emerald-500/10 text-emerald-200",
};

export const STATUS_DOT: Record<JobStatus, string> = {
  unassigned: "bg-amber-400",
  dispatched: "bg-sky-400",
  en_route: "bg-blue-400",
  in_progress: "bg-indigo-400",
  completed: "bg-emerald-400",
};

/** Same hues as STATUS_DOT, as text-color classes for tinting a status icon —
 * used wherever a compact row shows the icon instead of the full badge, so
 * status still pairs a distinct shape with color, never color alone. */
export const STATUS_ICON_COLOR: Record<JobStatus, string> = {
  unassigned: "text-amber-400",
  dispatched: "text-sky-400",
  en_route: "text-blue-400",
  in_progress: "text-indigo-400",
  completed: "text-emerald-400",
};

export const PRIORITY_TONE: Record<Priority, string> = {
  urgent: "border-rose-400/30 bg-rose-500/10 text-rose-200",
  standard: "border-white/10 bg-white/[0.04] text-zinc-300",
  low: "border-white/10 bg-white/[0.04] text-zinc-400",
};

export function r2(n: number): number {
  return Math.round(n * 100) / 100;
}
