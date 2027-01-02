// Colour tokens for r63/a — "Build-Your-Bundle Invoice" (dark theme, cyan accent, as assigned
// for this round).
//
// Contrast math (WCAG relative-luminance formula: L = 0.2126R + 0.7152G + 0.0722B on linearised
// sRGB channels; contrast = (L_lighter + 0.05) / (L_darker + 0.05)). Hand-computed below; the
// fuller worked arithmetic (incl. the two reference luminances) lives in the candidate note.
//
//   canvas   bg    #0B0B0F  ->  L = 0.00345
//   ink/fg   white #FFFFFF  ->  L = 1.0
//   surface  #15151B        ->  L = 0.00773  (the darkest non-canvas "ink" any small accent text
//            or icon sits against near a card edge — there is no literal dark *text* colour in a
//            dark theme, so this elevated-panel tone stands in for the brief's "darkest ink" check)
//
//   accent        #06B6D4 (cyan-500)  L = 0.38216
//     vs canvas (#0B0B0F)  -> 8.08:1   (fills/borders/bars/large text: clears the 3:1 floor easily)
//     vs white  (#FFFFFF)  -> 2.43:1   (FAILS 4.5:1 — white text ON a solid accent fill is never
//                                        used anywhere on this route for exactly this reason)
//     vs surface(#15151B)  -> 7.49:1   ("darkest ink" check — clears both 3:1 and 4.5:1)
//     -> because white-on-accent fails, every place text sits on a solid `accent` fill (the
//        stepper's active state has none, but the "apply discount" chip does) uses `inkOnAccent`
//        (= canvas bg, #0B0B0F) as its text colour instead of white. Contrast of near-black ink
//        on this fill is the same pair as "accent vs canvas" above = 8.08:1, comfortably >=4.5:1.
//
//   accentText    #67E8F9 (cyan-300)  L = 0.67471  — a brighter tint of the SAME hue, used for
//     every instance of small accent TEXT/ICONS sitting directly on the canvas (not inside a
//     fill) and for every focus ring, per the brief's instruction not to reuse the saturated base
//     value for small text even where it would technically pass.
//     vs canvas (#0B0B0F)  -> 13.56:1
//     vs surface(#15151B)  -> 12.56:1
//     vs white  (#FFFFFF)  -> 1.45:1  (not used as a fill, so this pairing never occurs)
//
// fgSoft/muted are the brief's own dark-theme defaults (zinc-300 / zinc-400); muted vs canvas
// computes to 7.66:1, comfortably clear of the 4.5:1 small-text floor used for captions, the
// ghost numerals, and tracked labels throughout this page.
export const COLOR = {
  bg: "#0B0B0F",
  surface: "#15151B",
  surfaceAlt: "#1C1C24",
  border: "#27272A",
  borderStrong: "#3F3F46",
  ink: "#FFFFFF",
  fg: "#FFFFFF",
  fgSoft: "#D4D4D8",
  muted: "#A1A1AA",
  accent: "#06B6D4",
  accentText: "#67E8F9",
  inkOnAccent: "#0B0B0F",
} as const;
