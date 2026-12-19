// Colour tokens for r62/a — "Priority Stack" (light theme, emerald accent, as assigned for this round).
//
// Contrast math (WCAG relative-luminance formula: L = 0.2126R + 0.7152G + 0.0722B on linearised
// sRGB channels; contrast = (L_lighter + 0.05) / (L_darker + 0.05)). Computed by hand against the
// page background (#FFFFFF, L = 1.0):
//
//   accent        #059669 (emerald-600) on #FFFFFF  ->  3.77:1
//     — non-text / large-text only: weight-bar segments, borders, fills, and any emerald text set
//       at >=24px regular or >=19px (600) bold. Clears the 3:1 "large text / UI component" floor.
//   accentStrong  #047857 (emerald-700) on #FFFFFF  ->  5.47:1
//     — small text, icons, and every focus ring. Also the fill colour whenever small white text
//       sits ON a filled emerald badge/button (white #FFFFFF on #047857 is the same 5.47:1, since
//       WCAG contrast is symmetric) — clears 4.5:1 AA with margin, where accent's own 3.77:1 would
//       not have been enough for small white-on-fill text.
//   ink           #0F0F11 on #FFFFFF                ->  19.6:1  (headings, primary text)
//   fgSoft        #3F3F46 (zinc-700) on #FFFFFF      ->  10.4:1  (body copy)
//   muted         #71717A (zinc-500) on #FFFFFF      ->  4.83:1  (captions, tracked labels, the
//       ghost numeral, decorative glyphs — all sized >=12px text or >=24px graphic, so this clears
//       both the 4.5:1 small-text floor and the 3:1 large-text/graphic floor with room to spare)
//
// accentSoft (#D1FAE5, emerald-100) is used only as a non-text decorative tint and is never a text
// or focus-ring colour, so it is exempt from the above and carries no contrast requirement.
export const COLOR = {
  bg: "#FFFFFF",
  surface: "#F7F7F8",
  surfaceAlt: "#ECECEE",
  border: "#E4E4E7",
  borderStrong: "#D4D4D8",
  ink: "#0F0F11",
  fg: "#0F0F11",
  fgSoft: "#3F3F46",
  muted: "#71717A",
  accent: "#059669",
  accentStrong: "#047857",
  accentSoft: "#D1FAE5",
} as const;

// Monochrome-first weight-bar palette: only the #1 priority segment carries the accent colour: the
// rest step down a neutral grey scale. "Colour does hierarchy work only via a tiny amount of
// accent" — this is that tiny amount, spent on the single most important element in the bar.
export const RANK_SHADES = [COLOR.accent, "#27272A", "#52525B", "#71717A", "#A1A1AA"] as const;
