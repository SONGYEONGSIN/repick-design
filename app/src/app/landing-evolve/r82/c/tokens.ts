// Shared color + utility tokens for this route only (r82/c). Kept local so this candidate stays
// self-contained and never reaches into a sibling route's files.
//
// THEME: light (brief's diversification note asked for light after r80's dark).
//
// ACCENT: fuchsia (diversification note asked for fuchsia/similarly-unused after r79 sky / r80
// blue / r81 amber). Picked a saturated, slightly-darkened fuchsia rather than a lighter/brighter
// one specifically so the FILL color itself already clears small-text AA once white text sits on
// top of it (see the math below) -- no separate "brighter tint" step is needed the way the
// brief's own dark-theme worked example needs one.
//
// Contrast math (WCAG relative-luminance formula, computed by hand -- see candidates/c.md for the
// full worked arithmetic):
//   ACCENT #A21CAF vs BG #FDFBFE          -> ~6.14:1  (fill / border / large-text floor, clears
//                                                        3:1 and 4.5:1 both with real headroom)
//   White (#FFFFFF) on ACCENT fill        -> ~6.32:1  (small text / icons on a filled accent
//                                                        background -- clears AA 4.5:1)
//   Dark ink (#1B1420) on ACCENT fill     -> ~2.95:1  (FAILS even the 3:1 large-text floor with
//                                                        this darker accent choice -- so dark ink
//                                                        is never used as text on an accent fill
//                                                        anywhere in this candidate; ON_ACCENT_TEXT
//                                                        is hard-set to white, always)
//   ACCENT_TEXT #86198F (darker tint) vs BG -> ~8.01:1 (small text / icons / focus ring placed
//                                                        directly on the page background --
//                                                        DARKER than the fill, not brighter,
//                                                        because this is a light theme: lightening
//                                                        the accent would REDUCE contrast against a
//                                                        light page, the inverse of the brief's own
//                                                        dark-theme worked example)
//   MUTED #5C5560 vs BG                   -> ~6.98:1  (muted body/caption text floor, near-white bg)
//   MUTED #5C5560 vs SURFACE #F6EFF5      -> ~6.36:1  (same muted text on the tinted card surface --
//                                                        still clears the stricter tinted-surface
//                                                        floor, not just the near-white one)
export const BG = "#FDFBFE";
export const SURFACE = "#F6EFF5";
export const SURFACE_RAISED = "#FFFFFF";
export const BORDER = "#E8DEE6";
export const BORDER_STRONG = "#D4C3D1";
export const FG = "#1B1420";
export const MUTED = "#5C5560";

export const ACCENT = "#A21CAF";
export const ACCENT_SOFT_BG = "rgba(162, 28, 175, 0.10)";
export const ACCENT_TEXT = "#86198F";
export const ON_ACCENT_TEXT = "#FFFFFF";

// No leading `outline-none` anywhere that reads this: in this repo's Tailwind v4, `outline-none`
// sets the `--tw-outline-style` custom property to `none`, which a later `focus-visible:outline-*`
// utility also reads -- so `outline-none` + `focus-visible:outline` self-cancels and paints
// nothing on focus even though the classes are present. Every interactive element in this route
// uses this single exported string instead of a bare `ring-*` utility (which paints fully
// transparent in this Tailwind v4 setup).
export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#86198F]";

// Line-length containers. Formula: characters-per-line = container-px / (0.44 * font-size-px)
// (Pretendard's mixed Latin+Korean average glyph advance is 0.44em -- the CSS `ch` unit is NOT
// used for this because it is the advance of the digit `0`, ~35% wider than that true average).
// Ceiling is 75 characters, target ~70; all four land with margin below it:
//   PROSE_LG     -> 520px at text-lg (18px):   520 / (0.44 * 18) = 520 / 7.92 ~= 65.7 chars
//   PROSE_MD     -> 480px at text-base (16px): 480 / (0.44 * 16) = 480 / 7.04 ~= 68.2 chars
//   PROSE_SM     -> 340px at text-sm (14px):   340 / (0.44 * 14) = 340 / 6.16 ~= 55.2 chars
//   PROSE_FOOTER -> 360px at text-xs (12px):   360 / (0.44 * 12) = 360 / 5.28 ~= 68.2 chars
export const PROSE_LG = "max-w-[520px]";
export const PROSE_MD = "max-w-[480px]";
export const PROSE_SM = "max-w-[340px]";
export const PROSE_FOOTER = "max-w-[360px]";
