export function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

// Real light theme — true white canvas, zinc hairlines, one accent hue (emerald) for the whole
// page. No cream/paper/sepia tint anywhere. TEXT_MUTED (zinc-500) is only ever placed on
// bg-white/bg-zinc-50; TEXT_MUTED_ON_TINT (zinc-600) is the floor used on tinted surfaces
// (segmented track, filter chips, table head, badge pills) where zinc-500 would fail contrast.
export const APP_BG = "bg-zinc-50";
export const PANEL_BG = "bg-white";
export const BORDER = "border-zinc-200";
export const BORDER_STRONG = "border-zinc-300";
export const SURFACE_TINT = "bg-zinc-100";
export const SURFACE_INSET = "bg-zinc-50";
export const HOVER_BG = "hover:bg-zinc-100";

export const TEXT_STRONG = "text-zinc-900";
export const TEXT_MUTED = "text-zinc-500";
export const TEXT_MUTED_ON_TINT = "text-zinc-600";

// Accent text/buttons use emerald-700, not emerald-600: white-on-emerald-600 and
// emerald-600-on-white both land under the 4.5:1 normal-text floor at this weight/size.
// emerald-700 clears it. emerald-600 is kept only for non-text 3:1 uses (the live-bar stripe,
// focus outlines) where it is always paired with an icon + text label, never meaning alone.
export const ACCENT_TEXT = "text-emerald-700";
export const ACCENT_BG = "bg-emerald-700";
export const ACCENT_BG_HOVER = "hover:bg-emerald-800";
export const ACCENT_SUBTLE = "bg-emerald-50 text-emerald-700";
export const ACCENT_BORDER = "border-emerald-700";
export const ACCENT_HEX = "#047857"; // emerald-700, for inline SVG/CSS outline + stroke values
export const ACCENT_HEX_SOFT = "#059669"; // emerald-600, decorative-only (bar stripe, dot)

export const TRANSITION = "transition duration-200 ease-out motion-reduce:transition-none";

// Paint-verified focus pattern: focus-visible:outline alone, never combined with outline-none on
// the same element. ring-*/ring-offset-* is left out entirely — Tailwind v4 renders that utility
// transparent in this build, so it would silently fail the visible-focus requirement.
export const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700";
export const FOCUS_INSET = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-emerald-700";

export const NUM = "tabular-nums";

export const DISPLAY_FACE = { fontFamily: "var(--font-display-wide)" } as const;
