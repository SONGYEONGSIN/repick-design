// Shared color + utility tokens for this route only (r81/c). Kept local so this candidate stays
// self-contained and never reaches into a sibling route's files.
//
// THEME: light. Catalog is dark:36 / light:29 at the time this was written, so light is the
// statistically rarer (and here, deliberately chosen) option; the coverage-radar concept reads
// fine as a clean "paper map" on a light surface, so there was no concept-driven reason to go dark.
//
// ACCENT: a custom burnt-orange hue, NOT the brief's default #6E56CF and NOT a stock Tailwind
// token. Catalog accent-family usage at write time: amber 8, teal 8, violet-hex 7, blue 6,
// indigo 6, cyan 5, emerald 5, rose 5, sky 5, orange 3, violet 3, lime 2, green 1 -- orange was
// one of the least-used non-saturated families, and a warm orange also pairs naturally with the
// "radar / coverage" spatial metaphor (think sonar amber-orange sweep) without reaching for the
// banned amber/teal saturated extremes.
//
// Contrast math (WCAG relative-luminance formula, computed by hand, not eyeballed):
//   #B8490C (ACCENT) vs #FDFCFA (page bg)      -> 5.25:1  (fill/border/large-text floor, clears 3:1
//                                                            with real headroom)
//   #B8490C (ACCENT) vs #F5F2EC (card surface) -> ~4.5:1  (still clears the 3:1 non-text floor)
//   #FFFFFF on #B8490C (fill)                  -> 5.25:1  (small/body text on accent fill, clears
//                                                            AA 4.5:1 -- same two colors, contrast
//                                                            ratio is symmetric regardless of which
//                                                            one is "foreground")
//   #14130F (ink) on #B8490C (fill)            -> ~3.74:1 (dark ink on fill: passes only for
//                                                            large/bold text (>=19px bold or
//                                                            >=24px) or non-text elements -- NOT
//                                                            for small body text, mirrors the
//                                                            brief's own worked #6E56CF example)
//   #9A3D0A (ACCENT_TEXT, darker tint) vs #FDFCFA -> 6.90:1 (small text / icons / focus ring: a
//                                                            DARKER tint than the fill, not a
//                                                            brighter one -- because this is a
//                                                            light theme, lightening the accent
//                                                            would REDUCE contrast against a light
//                                                            page, so the brief's dark-theme
//                                                            "brighten for small text" rule is
//                                                            inverted here on purpose; see c.md.)
//   #5B5650 (MUTED) vs #FDFCFA (page bg)       -> ~6.9:1   (muted body/caption floor)
export const BG = "#FDFCFA";
export const SURFACE = "#F5F2EC";
export const SURFACE_RAISED = "#FFFFFF";
export const BORDER = "#E6E1D6";
export const BORDER_STRONG = "#D2CBBB";
export const FG = "#14130F";
export const MUTED = "#5B5650";

export const ACCENT = "#B8490C";
export const ACCENT_SOFT_BG = "rgba(184, 73, 12, 0.10)";
export const ACCENT_TEXT = "#9A3D0A";
export const ON_ACCENT_TEXT = "#FFFFFF";
export const ON_ACCENT_TEXT_LARGE = FG;

// No leading `outline-none` anywhere that reads this: in this repo's Tailwind v4, `outline-none`
// sets the `--tw-outline-style` custom property to `none`, which a later `focus-visible:outline-*`
// utility also reads -- so `outline-none` + `focus-visible:outline` self-cancels and paints
// nothing on focus even though the classes are present. Every interactive element in this route
// uses this single exported string (see the focus-ring audit in candidates/c.md).
export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A3D0A]";

// Line-length containers. Formula: characters-per-line = container-px / (0.44 * font-size-px)
// (Pretendard/Inter mixed-body average glyph advance is 0.44em, not the wider `ch` unit). Ceiling
// is 75 characters; all four land with margin below it:
//   PROSE_LG     -> 540px at text-lg (18px): 540 / (0.44 * 18) = 540 / 7.92  ~= 68.2 chars
//   PROSE_MD     -> 480px at text-base (16px): 480 / (0.44 * 16) = 480 / 7.04 ~= 68.2 chars
//   PROSE_SM     -> 340px at text-sm (14px): 340 / (0.44 * 14) = 340 / 6.16  ~= 55.2 chars
//   PROSE_FOOTER -> 360px at text-xs (12px): 360 / (0.44 * 12) = 360 / 5.28  ~= 68.2 chars
export const PROSE_LG = "max-w-[540px]";
export const PROSE_MD = "max-w-[480px]";
export const PROSE_SM = "max-w-[340px]";
export const PROSE_FOOTER = "max-w-[360px]";
