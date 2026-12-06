// Colour tokens for r63/b — "Eligibility Flow" (light theme, orange accent,
// as assigned for this round).
//
// Contrast math (WCAG relative-luminance formula: for each sRGB channel c in
// [0,1], c_lin = c/12.92 if c <= 0.03928 else ((c+0.055)/1.055)^2.4; L =
// 0.2126*R_lin + 0.7152*G_lin + 0.0722*B_lin; contrast = (L_lighter + 0.05) /
// (L_darker + 0.05)). Computed by hand, channel by channel:
//
//   bg #FFFFFF (L = 1.0) — the canvas IS white here, so "against canvas" and
//     "against white" are the same number for every token below; noted once.
//
//   accent        #EA580C (orange-600), L = 0.2450
//     on bg/white -> (1.05)/(0.2450+0.05) = 3.56:1
//     on ink      -> (0.2450+0.05)/(0.0101+0.05) = 4.91:1
//     — non-text / large-text only: the flow diagram's final-node bar fill
//       (16px x up to 140px, well over the 24px graphic floor), borders, and
//       any orange text set at >=24px regular or >=19px (600) bold. Clears
//       the 3:1 large-text/UI-component floor but NOT 4.5:1, so it never
//       carries small text on its own — the number LABELLING that bar is
//       set in accentStrong instead (see FlowDiagram.tsx).
//   accentStrong  #C2410C (orange-700), L = 0.1528
//     on bg/white -> (1.05)/(0.1528+0.05) = 5.18:1
//     on ink      -> (0.1528+0.05)/(0.0101+0.05) = 3.38:1
//     — small text, icons, every focus ring, AND the fill colour whenever
//       small white text sits ON a filled orange surface (white #FFFFFF on
//       #C2410C is the same 5.18:1, contrast is symmetric) — clears 4.5:1 AA
//       with margin, where accent's own 3.56:1 would not have been enough.
//       Note: on a LIGHT canvas the small-text tint must be DARKER than the
//       large-fill accent, not lighter — a lighter tint of the same hue would
//       only lower contrast against a white background.
//   ink           #1C1917 (stone-900), L = 0.0101   on bg -> 17.49:1  (headings)
//   fgSoft        #44403C (stone-700), L = 0.0522   on bg -> 10.27:1  (body copy)
//   muted         #78716C (stone-500), L = 0.1690   on bg -> 4.80:1   (captions,
//       tracked labels, the ghost numeral, decorative glyphs — sized >=12px
//       text or >=24px graphic, clearing both the 4.5:1 small-text floor and
//       the 3:1 large-text/graphic floor)
//
// accentSoft (#FFEDD5, orange-100) is used only as a non-text decorative tint
// (the flow diagram's second ribbon, the one feeding the accent-filled final
// node) and is never a text or focus-ring colour, so it carries no contrast
// requirement.
export const COLOR = {
  bg: "#FFFFFF",
  surface: "#FAFAF9",
  surfaceAlt: "#F5F5F4",
  border: "#E7E5E4",
  borderStrong: "#D6D3D1",
  ink: "#1C1917",
  fg: "#1C1917",
  fgSoft: "#44403C",
  muted: "#78716C",
  accent: "#EA580C",
  accentStrong: "#C2410C",
  accentSoft: "#FFEDD5",
} as const;
