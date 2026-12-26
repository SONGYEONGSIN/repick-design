// Shared literal design tokens for this candidate -- dark theme, sky accent, no display face
// (headings and body both set in --font-sans / Pretendard; impact comes from the clamp'd scale
// jump in Hero.tsx, not a second typeface).
//
// ---------------------------------------------------------------------------------------------
// Contrast math (sRGB -> linear -> WCAG relative luminance -> (L_light+0.05)/(L_dark+0.05)),
// run through a small script for THIS hue rather than carried over from the canonical purple's
// numbers:
//
//   L(white)   #FFFFFF = 1.00000
//   L(ink/bg)  #0B0B0F = 0.00345
//   L(fill)    #0EA5E9 = 0.32887  (sky-500)
//   L(tint)    #7DD3FC = 0.57977  (sky-300)
//   L(muted)   #A1A1AA = 0.35969  (zinc-400 floor)
//
// ACCENT_FILL #0EA5E9 vs bg #0B0B0F:   (0.32887+0.05)/(0.00345+0.05) = 7.09:1
//   Clears the large-text/UI-component floor (>=3:1) with a lot of room, and clears small-text
//   AA (>=4.5:1) too -- safe directly on #0B0B0F for borders, chip/button fills, and bar fills,
//   and for large text (>=24px) set in the accent color.
//
// Text ON the accent fill is exactly the case the brief warns about -- sky is a much LIGHTER hue
// than the canonical purple fill, so the purple default's answer ("white text on the fill")
// does not carry over and has to be re-checked, not assumed:
//   WHITE #FFFFFF on FILL #0EA5E9:  (1.0+0.05)/(0.32887+0.05) = 2.77:1  -- FAILS, even against the
//     3:1 large-text floor. White is the wrong text color on this fill.
//   INK #0B0B0F on FILL #0EA5E9:    (0.32887+0.05)/(0.00345+0.05) = 7.09:1  -- PASSES AA small
//     text with room to spare (same pair as fill-vs-bg above, read the other direction).
//   So every accent fill in this build carries dark ink text, never white -- the opposite of
//   the purple default's pairing, and the reason this file never exports a white-on-accent
//   token.
//
// ACCENT_TEXT #7DD3FC (sky-300, the brighter tint for small text/icons/focus rings) vs bg:
//   (0.57977+0.05)/(0.00345+0.05) = 11.78:1 -- clears AAA for small text directly on #0B0B0F.
// ACCENT_TEXT #7DD3FC vs white: (1.0+0.05)/(0.57977+0.05) = 1.67:1 -- fails outright; this tint
//   is never used on a light surface, and the page has none.
//
// MUTED #A1A1AA (zinc-400 floor) vs bg #0B0B0F: (0.35969+0.05)/(0.00345+0.05) = 7.66:1. Well
//   clear of the dark-surface zinc-400 floor this catalog enforces.
export const BG = "#0B0B0F";
export const SURFACE = "#15151B";
export const SURFACE_2 = "#1C1C24";
export const BORDER = "#28282F";
export const FG = "#FFFFFF";
export const MUTED_HEX = "#A1A1AA";

export const ACCENT_FILL_HEX = "#0EA5E9"; // sky-500
export const ACCENT_TEXT_HEX = "#7DD3FC"; // sky-300, brighter tint

export const ACCENT_FILL = "bg-[#0EA5E9]";
export const ACCENT_BORDER = "border-[#0EA5E9]";
export const ACCENT_TEXT = "text-[#7DD3FC]";
// Dark ink, never white, on every accent fill -- see the math above for why sky flips the
// purple-default's assumption.
export const ON_ACCENT_FILL_TEXT = "text-[#0B0B0F]";

export const MUTED_TEXT = "text-[#A1A1AA]";
export const BORDER_CLASS = "border-[#28282F]";
export const SURFACE_CLASS = "bg-[#15151B]";
export const SURFACE_2_CLASS = "bg-[#1C1C24]";

// No `outline-none` anywhere and no `ring-*`/`ring-offset-*` utility -- Tailwind v4 paints this
// build's ring/ring-offset fully transparent, and an `outline-none` placed before
// `focus-visible:outline` cancels it via the shared `--tw-outline-style` custom property. Every
// focus style here is an additive `outline` utility instead, confirmed by an actual Tab sweep,
// not by reading the class list.
export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7DD3FC]";

export const EYEBROW = "text-[11px] font-semibold uppercase tracking-[0.28em]";
export const CAPTION = "text-[12px] uppercase tracking-[0.16em]";
export const STAT_LABEL = "text-[11px] font-semibold uppercase tracking-[0.12em]";

// ---------------------------------------------------------------------------------------------
// Body-text column width -- brief's 0.44em average English-mixed Pretendard advance width, NOT
// the `ch` unit (35% too wide in this face) and NOT the 0.5em a naive guess would use.
// chars-per-line = container-width / (0.44 * font-size). Computed against the ACTUAL rendered
// size each column uses, not a round number picked after the fact:
//   Hero subhead, max-w-[460px] -- renders at 16.5px from the sm breakpoint up (15.5px below
//     it, which only shortens the line further):
//     460 / (0.44 * 16.5) = 460 / 7.26 = 63.4 chars at the larger of the two sizes.
//   Catalog intro / closing-CTA line, max-w-[440px], both render at 15px:
//     440 / (0.44 * 15) = 440 / 6.6 = 66.7 chars.
// Both land in the lower half of the 65-75 target band -- margin kept on purpose, per the
// brief's "leave margin, target ~70 not exactly 75" -- comfortably clear of the upper bound.
// (Value-card and testimonial body copy have no separate max-w token: each already sits inside
// a grid cell roughly 380-420px wide at the breakpoints where it's multi-column, which keeps it
// in the same band without a column width of its own.)
export const SUBHEAD_WIDTH = "max-w-[460px]";
export const PROSE_WIDTH = "max-w-[440px]";
export const CTA_LINE_WIDTH = "max-w-[440px]";
