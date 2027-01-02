export function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

// Light theme, true white. Teal is the only accent hue anywhere on this page — every other color
// is zinc/neutral. TEXT_SECONDARY (zinc-500) is only ever placed on bg-white / bg-zinc-50 surfaces;
// TEXT_SECONDARY_TINT (zinc-600) is the floor used on tinted surfaces (zinc-100+, segmented tracks,
// badge pills, table head) where zinc-500 would fail contrast.
export const APP_BG = "bg-zinc-50";
export const PANEL_BG = "bg-white";
export const BORDER = "border-zinc-200";
export const BORDER_STRONG = "border-zinc-300";
export const SURFACE_INSET = "bg-zinc-50";
export const SURFACE_TINT = "bg-zinc-100";
export const HOVER_BG = "hover:bg-zinc-100";

export const TEXT_PRIMARY = "text-zinc-900";
export const TEXT_SECONDARY = "text-zinc-500";
export const TEXT_SECONDARY_TINT = "text-zinc-600";
export const TEXT_PLACEHOLDER = "text-zinc-400";

export const ACCENT_TEXT = "text-teal-700";
export const ACCENT_BG = "bg-teal-600";
export const ACCENT_BG_HOVER = "hover:bg-teal-700";
export const ACCENT_SUBTLE = "bg-teal-50 text-teal-700";
export const ACCENT_BORDER = "border-teal-600";
export const ACCENT_RING = "#0d9488"; // teal-600, used for inline SVG outline/stroke styles

export const TRANSITION = "transition duration-200 ease-out motion-reduce:transition-none";

// Safe focus pattern for this build: focus-visible:outline only, never paired with outline-none on
// the same element (that combination self-cancels in this Tailwind runtime).
export const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600";
export const FOCUS_INSET = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-600";

export const NUM = "tabular-nums";

export const DISPLAY_FONT = { fontFamily: "var(--font-display-mono)" };
