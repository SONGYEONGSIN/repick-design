// Shared color + utility tokens for this route only. Kept local to r80/c so this candidate
// stays self-contained and does not reach into any sibling route's files.
//
// Accent contrast math (see candidates/c.md for the full worked version):
//   #2A5FD9 on #0B0B0F (page bg)      -> 3.50:1  (large-text / fill / border floor, clears 3:1)
//   #2A5FD9 on #15151B (card surface) -> 3.21:1  (still clears 3:1)
//   #FFFFFF on #2A5FD9 (fill)         -> 5.62:1  (small/body text on accent fill, clears AA 4.5:1
//                                                   with real headroom, not a "just barely" pass)
//   #0B0B0F on #2A5FD9 (fill)         -> 3.50:1  (dark ink on fill: large/bold text or non-text only)
//   #8FB7FF on #0B0B0F (page bg)      -> 9.72:1  (bright tint — small text, icons, focus ring)
//   #A1A1AA on #0B0B0F (page bg)      -> 7.66:1  (muted body copy, clears the zinc-400 dark floor)
export const BG = "#0B0B0F";
export const SURFACE = "#15151B";
export const SURFACE_RAISED = "#1B1B22";
export const ILLUSTRATION_BG = "#17171D";
export const BORDER = "#26262E";
export const BORDER_STRONG = "#34343D";
export const FG = "#FFFFFF";
export const MUTED = "#A1A1AA";

// Accent: a deliberately-chosen blue, not a stock Tailwind blue token.
export const ACCENT = "#2A5FD9";
export const ACCENT_SOFT_BG = "rgba(42, 95, 217, 0.14)";
export const ACCENT_TINT = "#8FB7FF";
export const ON_ACCENT_TEXT = "#FFFFFF";
export const ON_ACCENT_TEXT_LARGE = BG;

// No leading `outline-none`: in this repo's Tailwind v4, `outline-none` sets the
// `--tw-outline-style` custom property to `none`, which a later `focus-visible:outline-*`
// utility also reads -- so `outline-none` + `focus-visible:outline` self-cancels and paints
// nothing on focus, even though the classes are present (page-brief-core.md §2, "죽은 관용구").
export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8FB7FF]";

// Line-length containers (see candidates/c.md §2 for the per-size character math):
//   PROSE_LG     -> 550px at text-lg (18px): 550 / (0.44 * 18) ≈ 69.4 chars
//   PROSE_MD     -> 500px at text-base (16px): 500 / (0.44 * 16) ≈ 71.0 chars
//   PROSE_SM     -> 380px at text-sm (14px): 380 / (0.44 * 14) ≈ 61.7 chars (short is fine, only the cap matters)
//   PROSE_FOOTER -> 370px at text-xs (12px): 370 / (0.44 * 12) ≈ 70.1 chars
export const PROSE_LG = "max-w-[550px]";
export const PROSE_MD = "max-w-[500px]";
export const PROSE_SM = "max-w-[380px]";
export const PROSE_FOOTER = "max-w-[370px]";
