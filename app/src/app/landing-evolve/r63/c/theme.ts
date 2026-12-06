// Colour tokens for r63/c — "30-Day Price Heatmap" (dark theme, lime accent, assigned for this round).
//
// Contrast math (WCAG relative-luminance formula: for each sRGB channel c in [0,1],
// c_lin = c/12.92 if c<=0.03928 else ((c+0.055)/1.055)^2.4; L = 0.2126R+0.7152G+0.0722B;
// contrast = (L_lighter+0.05)/(L_darker+0.05)). Computed by hand, three reference surfaces
// as the brief asks: canvas (#0B0B0F), white (#FFFFFF), and our darkest ink (#0B0B0F, same
// value as canvas in this dark theme — it is the colour we put as TEXT on top of light-ish
// accent fills, never as a background on its own panel).
//
//   bg      #0B0B0F                                    L = 0.00345
//   accent  #84CC16 (lime-500)                          L = 0.4813
//     vs bg (#0B0B0F)    -> (0.4813+0.05)/(0.00345+0.05) = 9.94:1
//     vs white (#FFFFFF) -> (1.05)/(0.4813+0.05)          = 1.98:1   (fails even the 3:1 floor —
//       white text/icons must NEVER sit on an `accent` fill)
//     vs ink (#0B0B0F)   -> same pair as "vs bg" above    = 9.94:1  (dark ink ON an accent fill
//       clears 4.5:1 with room to spare — this is the rule we actually use: accent-filled chips
//       get dark-ink text/icons, never white)
//     Use: fills, bars, borders, and any accent text/graphic >=24px — all only need 3:1 against
//     their neighbouring surface, and 9.94:1 clears that many times over.
//   accentBright #A3E635 (lime-400)                      L = 0.6471
//     vs bg (#0B0B0F)    -> (0.6471+0.05)/(0.00345+0.05) = 13.05:1 (small text/icons/focus rings —
//       clears the 4.5:1 AA floor for small text with a wide margin)
//     vs white           -> 1.05/0.6971                  = 1.51:1  (also never white-on-fill)
//     vs ink              -> 13.05:1 (same pairing as vs bg)
//   fg      #FFFFFF  vs bg -> 21.0:1   (headings, primary text)
//   fgSoft  #D4D4D8 (zinc-300) vs bg -> 13.3:1  (body copy)
//   muted   #A1A1AA (zinc-400, the explicit gate floor) vs bg -> 7.66:1
//     (captions, tracked eyebrows, ghost numerals, decorative glyphs — all comfortably clear
//     both the 4.5:1 small-text floor and the 3:1 large-text/graphic floor)
//
// Rule derived from the above and used everywhere in this folder: accent/accentBright fills
// always pair with INK text (never white), and accent/accentBright as a small text or icon
// colour always sits directly on `bg`/`surface`, never on a light fill.
export const COLOR = {
  bg: "#0B0B0F",
  surface: "#15151B",
  surfaceAlt: "#1C1C24",
  border: "#262631",
  borderStrong: "#34343F",
  ink: "#0B0B0F",
  fg: "#FFFFFF",
  fgSoft: "#D4D4D8",
  muted: "#A1A1AA",
  accent: "#84CC16",
  accentBright: "#A3E635",
  accentSoft: "rgba(132, 204, 22, 0.16)",
  failSurface: "#15151B",
} as const;
