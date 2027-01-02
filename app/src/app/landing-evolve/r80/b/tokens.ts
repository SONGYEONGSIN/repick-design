// Design tokens for this route — forced dark theme, green accent assignment.
//
// Contrast math (full derivation also logged in candidates/b.md):
//   - #22C55E accent on #0B0B0F page background: 8.62:1 — clears AA at every
//     text size (large *and* small), so no brighter tint is required for
//     small text/icons on the page background.
//   - #0B0B0F (dark ink) as text ON a #22C55E accent fill: 8.62:1 (same pair,
//     read the other direction) — use dark ink on filled accent surfaces.
//   - white (#FFFFFF) ON a #22C55E accent fill: 2.28:1 — fails AA outright.
//     Never put white text on this accent's fill.
//   - muted #A1A1AA (zinc-400, the repo's dark-mode floor) on #0B0B0F: 7.67:1.
export const BG = "#0B0B0F";
export const PANEL = "#141419";
export const PANEL_ALT = "#1C1C22";
export const ACCENT_PANEL = "#10231A"; // dark green-tinted panel for the live-offer surfaces
export const BORDER = "rgba(255,255,255,0.1)";
export const INK = "#F5F5F7";
export const MUTED = "#A1A1AA";
export const ACCENT = "#22C55E";
export const ACCENT_INK = "#0B0B0F"; // text color to use ON the accent fill — never white

export const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#22C55E]";

/** The one allow-listed display face used for this route, headline/display text only. */
export const DISPLAY_FONT = { fontFamily: "var(--font-display-grotesk)" } as const;

/**
 * Pretendard/Latin-mix average glyph width is 0.44em (design-principles §Spacing).
 * charsPerLine = widthPx / (0.44 * fontSizePx) — used below to justify every
 * hand-picked max-width in the components against the 65–75 char cap.
 *
 *   max-w-[539px] @ 18px body  -> 539 / (0.44*18) = 68.1 chars
 *   max-w-[480px] @ 16px body  -> 480 / (0.44*16) = 68.2 chars
 *
 * Both sit near 70, comfortably under the 75-char failure threshold, with
 * margin to spare — never measured in `ch` (Pretendard's `ch` runs ~35% wide).
 */
export function proseWidthPx(targetChars: number, fontSizePx: number): number {
  return Math.round(targetChars * 0.44 * fontSizePx);
}
