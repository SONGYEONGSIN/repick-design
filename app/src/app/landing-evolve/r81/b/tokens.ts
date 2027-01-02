// Design tokens for this route — forced dark theme, lime accent assignment.
//
// Contrast math (full derivation also logged in candidates/b.md):
//   - Relative luminance of #84CC16 (accent): 0.4813
//   - Relative luminance of #0B0B0F (page bg / ink): 0.00345
//   - ACCENT on BG (small text/icons directly on the page background):
//       (0.4813+0.05)/(0.00345+0.05) = 9.94:1 — clears AA at every size
//       (large *and* small text), so no brighter tint is needed for small
//       accent-colored labels/icons sitting on the page background.
//   - Dark ink (#0B0B0F) as text ON a #84CC16 accent fill: same pair, same
//       ratio, 9.94:1 — use dark ink on every filled-accent surface.
//   - White (#FFFFFF) ON a #84CC16 accent fill: (1+0.05)/(0.4813+0.05) =
//       1.98:1 — fails AA outright. Never put white text on this accent's
//       fill; lime is a light/high-luminance hue, the opposite case from the
//       brief's #6E56CF example.
//   - Muted #A1A1AA (zinc-400, the repo's dark-mode floor) on #0B0B0F: 7.67:1.
export const BG = "#0B0B0F";
export const PANEL = "#141419";
export const PANEL_ALT = "#1C1C22";
export const ACCENT_PANEL = "#1A2410"; // dark lime-tinted panel for the live memo/verdict surfaces
export const BORDER = "rgba(255,255,255,0.1)";
export const INK = "#F5F5F7";
export const MUTED = "#A1A1AA";
export const ACCENT = "#84CC16";
export const ACCENT_INK = "#0B0B0F"; // text color to use ON the accent fill — never white

export const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#84CC16]";

/** The one allow-listed display face used for this route, headline/display text only.
 * Picked for the concept: a monospace display face reads like a printed audit
 * memo/report header, which is the whole conceit of this candidate. */
export const DISPLAY_FONT = { fontFamily: "var(--font-display-mono)" } as const;

/**
 * Pretendard/Latin-mix average glyph width is 0.44em (design-principles §Spacing).
 * charsPerLine = widthPx / (0.44 * fontSizePx) — used below to justify every
 * hand-picked max-width in the components against the 65–75 char cap.
 * Never measured in `ch` (Pretendard/Inter's `ch` runs ~35% wide of the real
 * average glyph advance).
 */
export function proseWidthPx(targetChars: number, fontSizePx: number): number {
  return Math.round(targetChars * 0.44 * fontSizePx);
}
