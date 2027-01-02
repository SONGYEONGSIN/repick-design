// Shared color tokens for r82/a ("Fairmark" \u2014 the price-history time scrubber).
// Dark theme (assigned default), rose accent (assigned, diversifying away from r79 sky /
// r80 blue / r81 amber). Every ratio below is the real WCAG relative-luminance contrast
// (L = 0.2126 R + 0.7152 G + 0.0722 B on linearized sRGB channels, contrast = (L1+0.05)/(L2+0.05)
// with L1 the lighter of the pair) \u2014 computed by hand, reproduced again in candidates/a.md.
//
// BG #0B0B0F: R=G=11/255=0.0431 -> lin 0.00335, B=15/255=0.0588 -> lin 0.00479
//   L_bg = 0.2126*0.00335 + 0.7152*0.00335 + 0.0722*0.00479 = 0.00345
//
// ACCENT #E11D48 (rose-600): R=225/255=0.8824->lin 0.7529, G=29/255=0.1137->lin 0.01228,
//   B=72/255=0.2824->lin 0.0648
//   L_accent = 0.2126*0.7529 + 0.7152*0.01228 + 0.0722*0.0648 = 0.17353
//   vs BG: (0.17353+0.05)/(0.00345+0.05) = 0.22353/0.05345 = 4.18:1
//   -> Clears the 3:1 large-text/non-text floor but NOT 4.5:1 body AA. Used only for: filled
//      badge/chip backgrounds, borders, the scrubber track fill, bars, and text set >=24px
//      (or >=19px bold) \u2014 never small body-size colored text.
//
// ACCENT_TINT #FDA4AF (rose-300): R=253/255=0.9922->lin 0.9825, G=164/255=0.6431->lin 0.3710,
//   B=175/255=0.6863->lin 0.4289
//   L_tint = 0.2126*0.9825 + 0.7152*0.3710 + 0.0722*0.4289 = 0.5052
//   vs BG: (0.5052+0.05)/(0.00345+0.05) = 0.5552/0.05345 = 10.39:1
//   -> Clears 4.5:1 with a wide margin. Used for: the eyebrow/caption copy, small accent icons,
//      and every focus-visible outline on this page (never the saturated ACCENT_HEX for those).
//
// Text ON a filled accent surface (ACCENT_HEX #E11D48 as the fill):
//   WHITE on #E11D48: (1.0+0.05)/(0.17353+0.05) = 1.05/0.22353 = 4.70:1 -> clears full-size AA,
//      so every label set on a filled accent chip/badge uses white, at any size used here.
//   DARK-INK (#0B0B0F) on #E11D48: (0.17353+0.05)/(0.00345+0.05) = 0.22353/0.05345 = 4.47:1 ->
//      just under 4.5, so treated as large-text/non-text only here (never used for small text
//      in this candidate \u2014 every accent-fill label is white instead, so this combination is
//      recorded but not actually relied on for body-size text).
export const COLOR = {
  bg: "#0B0B0F",
  surface: "#14141B",
  surfaceAlt: "#18181F",
  border: "#23232B",
  fg: "#FFFFFF",
  fgSoft: "#D4D4D8", // zinc-300
  muted: "#A1A1AA", // zinc-400 \u2014 floor for muted text on a dark surface (no dark:text-*-500/600)
  accent: "#E11D48", // rose-600 \u2014 fills/borders/bars/large text only, 4.18:1 on bg
  accentTint: "#FDA4AF", // rose-300 \u2014 small text/icons/focus rings, 10.39:1 on bg
} as const;

export const MUTED_TEXT = "text-zinc-400"; // #A1A1AA, 7.67:1 on #0B0B0F

export const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FDA4AF] focus-visible:rounded-[3px]";

export const STAT_LABEL = "text-[11px] font-semibold uppercase tracking-[0.12em]";

// Exactly three rendered font weights, everywhere in this route: font-normal (400, body copy),
// font-semibold (600, labels/captions/buttons/badges), font-extrabold (800, headline/H1/H2/
// large numerals). font-bold (700) and font-medium (500) are never used anywhere in r82/a.
// Display face: --font-display-mono only, Latin headline text only (the hero H1, the H2s, and
// the big tabular stat numerals) \u2014 body copy and all other text stay on --font-sans.

// ---- Body-copy line-length container widths ----
// Pretendard's mixed-glyph average advance is 0.44em (not the CSS `ch` unit, which in
// Pretendard renders ~35% wider than the true average). chars-per-line = container-px /
// (0.44 * font-size-px), solved here for container-px at a ~70-character target (ceiling 75):
//   - 16px body -> 493px container = 493 / (0.44*16) = 493/7.04 = 70.03 chars
//   - 18px lede -> 554px container = 554 / (0.44*18) = 554/7.92 = 69.95 chars
export const PROSE_16 = "max-w-[493px]";
export const PROSE_18 = "max-w-[554px]";
