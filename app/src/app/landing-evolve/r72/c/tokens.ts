// Shared literal design tokens -- dark theme, lime accent, Space Grotesk Display for headline
// text only (body stays on --font-sans / Pretendard).
//
// ---------------------------------------------------------------------------------------------
// Contrast math (sRGB -> linear -> WCAG relative luminance -> (L_light+0.05)/(L_dark+0.05)),
// computed for THIS hue rather than assumed:
//
//   L(white)      #FFFFFF = 1.00000
//   L(ink/bg)     #0B0B0F = 0.00345
//   L(surface)    #1C1C24 = 0.01205
//   L(accent)     #A3E635 = 0.64630  (lime-400)
//   L(muted)      #A1A1AA = 0.35969  (zinc-400 floor)
//
// ACCENT #A3E635 vs bg #0B0B0F:        (0.64630+0.05)/(0.00345+0.05) = 13.03:1
//   Clears AAA small text directly on #0B0B0F -- used as-is for small text, icons, focus rings,
//   and large text, with no separate "tint" needed (unlike a mid-tone hue, lime-400 is already
//   bright enough to read at any size against this background).
//
// Lime is a LIGHT hue, so the fill direction is the one that actually needs checking, per the
// brief's warning:
//   WHITE #FFFFFF on FILL #A3E635:  (1.0+0.05)/(0.64630+0.05) = 1.51:1 -- FAILS outright, even
//     against the 3:1 large-text floor. White text on this fill is unreadable.
//   INK #0B0B0F on FILL #A3E635:    (0.64630+0.05)/(0.00345+0.05) = 13.03:1 -- PASSES AAA small
//     text (same pair as accent-vs-bg above, read the other direction).
//   So every accent fill in this build carries dark ink text, never white.
//
// MUTED #A1A1AA (zinc-400 floor) vs bg #0B0B0F: (0.35969+0.05)/(0.00345+0.05) = 7.66:1.
// ACCENT vs surface #1C1C24 (card backgrounds): (0.64630+0.05)/(0.01205+0.05) = 11.22:1 -- the
//   lighter card surface still leaves huge headroom.
export const BG = "#0B0B0F";
export const SURFACE = "#15151B";
export const SURFACE_2 = "#1C1C24";
export const BORDER = "#28282F";
export const FG = "#FFFFFF";
export const MUTED_HEX = "#A1A1AA";

export const ACCENT_FILL_HEX = "#A3E635"; // lime-400
export const ACCENT_TEXT_HEX = "#A3E635"; // same token -- already >=4.5:1 on bg at any size

export const ACCENT_FILL = "bg-[#A3E635]";
export const ACCENT_BORDER = "border-[#A3E635]";
export const ACCENT_TEXT = "text-[#A3E635]";
// Dark ink, never white, on every accent fill -- see the math above.
export const ON_ACCENT_FILL_TEXT = "text-[#0B0B0F]";

export const MUTED_TEXT = "text-[#A1A1AA]";
export const BORDER_CLASS = "border-[#28282F]";
export const SURFACE_CLASS = "bg-[#15151B]";
export const SURFACE_2_CLASS = "bg-[#1C1C24]";

// No `outline-none` anywhere in this build, and no `ring-*`/`ring-offset-*` utility. Every focus
// style is an additive `outline` utility, verified by a Tab sweep of every interactive element
// (both stepper buttons, both anchors, both disclosure buttons, the skip link).
export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A3E635]";

export const EYEBROW = "text-[11px] font-semibold uppercase tracking-[0.28em]";
export const CAPTION = "text-[12px] font-normal uppercase tracking-[0.16em] text-[#A1A1AA]";
export const STAT_LABEL = "text-[11px] font-semibold uppercase tracking-[0.12em]";

// ---------------------------------------------------------------------------------------------
// Body-text column width -- brief's 0.44em average Pretendard-mixed advance width, not `ch`
// (runs ~35% wide in this face). chars-per-line = container_px / (0.44 * font-size_px).
//   Hero subhead, max-w-[460px], is 98 characters and renders at 15px under the sm breakpoint,
//   16px from sm up:
//     15px: 460 / (0.44 * 15) = 460 / 6.6   = 69.7 chars/line -> 98 / 69.7 = 1.41 -> wraps to 2
//       lines, inside the 65-75 target band with margin kept under the ceiling.
//     16px: 460 / (0.44 * 16) = 460 / 7.04  = 65.3 chars/line -> 98 / 65.3 = 1.50 -> still 2
//       lines at the larger size.
//   Value-section intro / breakdown copy, max-w-[440px] at 15px:
//     440 / (0.44 * 15) = 440 / 6.6 = 66.7 chars.
// (Social-proof story cards and product-preview captions have no separate max-w token: each
// sits inside a grid cell roughly 360-420px wide at the breakpoints where it wraps to columns,
// e.g. 400 / (0.44 * 15) = 60.6 chars -- still comfortably inside the band without its own width
// token.)
export const SUBHEAD_WIDTH = "max-w-[460px]";
export const PROSE_WIDTH = "max-w-[440px]";
