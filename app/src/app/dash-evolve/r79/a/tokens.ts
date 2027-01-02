/**
 * Muster — route-scoped design tokens (r79 / candidate a).
 *
 * THEME: dark, product-grade (n8n/Coinbase register, not theatrical). zinc-950 app
 * ground, zinc-900 panels, hairline borders at white/10, text floors at zinc-50/400.
 *
 * ACCENT: single true accent hue — amber — used only for the primary action, active
 * nav pill, focus rings and the one dominant chart series. Everything else stays
 * zinc/neutral. Severity and status badges intentionally use their OWN semantic
 * colors (rose/orange/sky/emerald/zinc) rather than the brand accent — that's the
 * brief's explicit carve-out ("severity/status semantics are allowed to use their
 * own established colors... as long as color is paired with text/icon"). None of
 * those semantic colors are reused for anything decorative or emphatic elsewhere on
 * the page, so the single-accent discipline for *UI chrome* still holds.
 */

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

// amber-400 — used only for UI chrome inside the trend chart (the crosshair guide
// and the focused day's marker ring), never for a data series. The two incident
// series keep the same rose/orange hues their severity badges use elsewhere, so a
// reader doesn't have to learn a second color mapping for "critical".
export const ACCENT_HEX = "#fbbf24";

export const APP_BG = "bg-zinc-950";
export const PANEL_BG = "bg-zinc-900";
export const BORDER = "border-white/10";
export const SURFACE_INSET = "bg-white/[0.04]";
export const CARD = "rounded-2xl border border-white/10 bg-zinc-900 shadow-sm shadow-black/20";

export const TEXT_PRIMARY = "text-zinc-50";
export const TEXT_SECONDARY = "text-zinc-300";
// Dark-theme secondary-text floor is zinc-400 — never dimmer. Both aux and muted
// pin to the floor on purpose; nothing on this page goes to zinc-500 or below.
export const TEXT_AUX = "text-zinc-400";
export const TEXT_MUTED = "text-zinc-400";

export const NUM = "tabular-nums [font-feature-settings:'tnum']";

export const ACCENT_TEXT = "text-amber-400";
export const ACCENT_SOLID = "bg-amber-400 text-zinc-950 hover:bg-amber-300 active:bg-amber-500";
export const ACCENT_SUBTLE = "border border-amber-400/30 bg-amber-400/10 text-amber-300";

export const HOVER_BG = "hover:bg-white/[0.06] active:bg-white/10";
export const HOVER_ROW = "hover:bg-white/[0.045]";
export const TRANSITION = "transition-colors duration-150 motion-reduce:transition-none";
export const TRANSITION_T = "transition-transform duration-200 ease-out motion-reduce:transition-none";

// Safe focus pattern only — never paired with a preceding `outline-none` (that sets
// --tw-outline-style:none and a later focus-visible:outline inherits it, rendering
// invisible), and never relying on ring-2+ring-offset alone (transparent in this
// Tailwind v4 build). A real `outline` property, applied directly to the focusable
// element itself.
export const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400";

export type Severity = "critical" | "major" | "minor";
export const SEVERITY_BADGE: Record<Severity, string> = {
  critical: "border-rose-400/30 bg-rose-400/10 text-rose-300",
  major: "border-orange-400/30 bg-orange-400/10 text-orange-300",
  minor: "border-white/10 bg-white/[0.04] text-zinc-300",
};
export const SEVERITY_LABEL: Record<Severity, string> = {
  critical: "Critical",
  major: "Major",
  minor: "Minor",
};

export type IncidentStatus = "triggered" | "acknowledged" | "investigating" | "resolved";
export const STATUS_BADGE: Record<IncidentStatus, string> = {
  triggered: "border-rose-400/30 bg-rose-400/10 text-rose-300",
  acknowledged: "border-white/10 bg-white/[0.04] text-zinc-300",
  investigating: "border-sky-400/30 bg-sky-400/10 text-sky-300",
  resolved: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
};
export const STATUS_LABEL: Record<IncidentStatus, string> = {
  triggered: "Triggered",
  acknowledged: "Acknowledged",
  investigating: "Investigating",
  resolved: "Resolved",
};

export function r2(n: number): number {
  return Math.round(n * 100) / 100;
}
