// Design tokens for r81/a — light theme (catalog is dark:36 / light:29, the brief asks us to
// lean light unless the concept demands dark; a clean paper-ledger aesthetic for a diff/comparison
// mechanism reads better on a bright, editorial page than on a dark "app" surface).
//
// Accent: NOT the brief default #6E56CF (violet). Chosen hue is a desaturated rust/terracotta —
// falls in the brief's "orange" family bucket (one of the under-used families: orange 3, violet 3,
// lime 2, green 1) but shifted darker/less saturated than a typical marketing-orange so it reads as
// editorial authority (masthead ink), not a sale sticker.
//
// Contrast computed by hand, sRGB -> linearized -> WCAG relative luminance (L), then
// contrast = (Lmax + 0.05) / (Lmin + 0.05):
//
//   L(white)         = 1.0
//   L(#A8430F) accent = 0.1237
//   L(#15140F) ink     = 0.0069
//   L(#55524C) muted   = 0.0847
//   L(#B91C1C) flagged = 0.1123
//   L(#15803D) good    = 0.1594
//
//   accent #A8430F vs white/off-white page:              (1.0+0.05)/(0.1237+0.05)  = 6.04:1
//     -> clears AA at every text size (small AND large), so the SAME hex is used for fills,
//        borders, small text, icons and the focus ring — no separate brighter "small text" tint is
//        needed the way a dark-background theme would need one (light bg already gives headroom).
//   white text ON the #A8430F accent fill:                same pair, same 6.04:1 — safe for small
//     text on filled accent surfaces (buttons, active toggle state, filled badges).
//   dark ink #15140F text ON the #A8430F accent fill:     (0.1237+0.05)/(0.0069+0.05) = 3.05:1
//     -> only clears the >=3:1 non-text / large-text floor, FAILS small body text at 4.5:1 — so
//        dark ink is never used as text on a filled accent surface here; always white.
//   muted #55524C on white/off-white:                     (1.0+0.05)/(0.0847+0.05)   = 7.80:1
//   flagged #B91C1C on white/off-white:                   (1.0+0.05)/(0.1123+0.05)   = 6.47:1
//   good #15803D on white/off-white:                      (1.0+0.05)/(0.1594+0.05)   = 5.01:1
//   ink #15140F on bg #FAF8F4 / card #FFFFFF:              ~16:1+ (both near the luminance extremes)
//
// Status colors (flagged/good) are semantic, not the brand accent — color is additionally always
// paired with an icon + text label per row, never the only signal.
export const BG = "#FAF8F4";
export const SURFACE = "#F2EFE8"; // one step off bg, used for section bands
export const CARD = "#FFFFFF";
export const BORDER = "#E4DFD4";
export const FG = "#15140F";
export const MUTED_HEX = "#55524C";
export const MUTED_SOFT_HEX = "#9C968C"; // decorative / large-text-only / non-text borders, NOT body text

export const ACCENT_HEX = "#A8430F";
export const ACCENT_SOFT_HEX = "#F7E4D6"; // light tint fill, dark ink on top (14.9:1, see above)
export const FLAGGED_HEX = "#B91C1C";
export const GOOD_HEX = "#15803D";
export const ON_ACCENT_TEXT = "text-white"; // never dark ink on a filled accent surface, see math above

export const ACCENT_FILL = "bg-[#A8430F]";
export const ACCENT_BORDER = "border-[#A8430F]";
export const ACCENT_TEXT = "text-[#A8430F]";
export const MUTED_TEXT = "text-[#55524C]";

// Explicit outline, never bare ring/ring-offset (this Tailwind v4 build paints ring+ring-offset
// fully transparent), and never paired with outline-none anywhere upstream of it.
export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A8430F]";
// Variant for controls already sitting on a filled accent surface — still a real, visible ring,
// just inverted so it doesn't disappear against its own fill.
export const FOCUS_RING_ON_ACCENT =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export const EYEBROW = "text-[12px] font-semibold uppercase tracking-[0.28em]";
export const CAPTION = "text-[11px] font-semibold uppercase tracking-[0.16em]";
export const STAT_LABEL = "text-[11px] font-semibold uppercase tracking-[0.12em]";
export const FIG_CAPTION = "text-[12px] font-normal tracking-[0.04em]";

// One allow-listed display face, Latin headline text only — never body copy, never mixed with
// another display variable. Catalog face usage right now: pretendard(none) 29, mono 13, grotesk 12,
// wide 11 — grotesk preferred per brief (under mono's count, not the rarest-to-the-point-of-odd).
export const DISPLAY_FONT = "var(--font-display-grotesk)";

// Body-width arithmetic (brief formula): chars-per-line = containerPx / (0.44 * fontSizePx).
// Target ~70 chars, hard ceiling 75. Every max-w-[...] below was picked against this, not eyeballed:
//   500px @ 17px -> 500 / (0.44*17) = 500/7.48  = 66.8 chars   (hero sub)
//   460px @ 16px -> 460 / (0.44*16) = 460/7.04  = 65.3 chars   (section intros)
//   430px @ 15px -> 430 / (0.44*15) = 430/6.6   = 65.2 chars   (card/ledger body text)
//   400px @ 14px -> 400 / (0.44*14) = 400/6.16  = 64.9 chars   (small captions)
// All comfortably under the 70-char target with margin, nowhere near the 75-char ceiling.
export const PROSE_500 = "max-w-[500px]";
export const PROSE_460 = "max-w-[460px]";
export const PROSE_430 = "max-w-[430px]";
export const PROSE_400 = "max-w-[400px]";
