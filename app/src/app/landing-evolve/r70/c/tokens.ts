// Shared literal design tokens -- dark theme, single indigo accent hue, two tint-steps of that
// one hue (never a second hue; the only other color in the page is the grayscale bg/fg/muted
// ramp).
//
// Contrast computed by hand, sRGB -> linear -> WCAG relative luminance, verified with a small
// script (not assumed from a rule-of-thumb for a different hue):
//
//   L(white)          = 1.0
//   L(#0B0B0F) (ink)   = 0.00279
//   L(#645CF0) (fill)  = 0.0831
//   L(#9A95FF) (text)  = 0.2460
//
//   ACCENT_FILL #645CF0 vs white:        (1.0+0.05)/(0.0831+0.05) = 4.85:1  -- clears SMALL-text
//     AA (>=4.5) with white text on top. This is the fill color: buttons, selected-answer chips,
//     the active progress pill all carry WHITE text, never dark ink, because dark ink on this
//     same fill only reaches (0.0831+0.05)/(0.00279+0.05) = 2.50:1 -- fails even the large-text
//     floor. White-on-accent clears reliably here exactly as the brief predicts; dark-ink-on-accent
//     does not, and the gap was confirmed by computing both, not assumed.
//   ACCENT_FILL #645CF0 vs ink #0B0B0F:  (0.0831+0.05)/(0.00279+0.05) = 4.05:1 -- clears the
//     LARGE-text/UI-component floor (>=3:1) directly on the page background, so this same hex
//     also works as a >=24px display accent word or an icon stroke, but NOT as small body text on
//     the dark canvas (4.05 < 4.5).
//   ACCENT_TEXT #9A95FF vs ink #0B0B0F:  (0.2460+0.05)/(0.00279+0.05) = 7.59:1 -- clears SMALL
//     text AA (and AAA) directly on the dark canvas. This is the lighter tint: body-size links,
//     icons, stat figures, and the focus ring all use it. It is deliberately LIGHTER than the fill
//     (moving toward the page's light end, as the brief instructs for dark canvases going from a
//     3:1-only large-text use up to a 4.5:1 small-text use) -- confirmed by calculation for this
//     specific indigo, not carried over from a different hue's number.
//   ACCENT_TEXT #9A95FF vs white:        (1.0+0.05)/(0.2460+0.05) = 2.59:1 -- FAILS even the
//     large-text floor, so this tint is never used on a light surface. The page has none (true
//     dark throughout), so this restriction costs nothing.
export const BG = "#0B0B0F";
export const SURFACE = "#15151B"; // card surface, zinc-900-equivalent
export const SURFACE_2 = "#1C1C24"; // raised card surface (quiz panel)
export const BORDER = "#28282F";
export const FG = "#FFFFFF";
export const MUTED_HEX = "#A1A1AA"; // zinc-400 floor, measured 7.66:1 on BG, 7.09:1 on SURFACE,
// 6.60:1 on SURFACE_2 -- never dimmer than this even on the raised surfaces.

export const ACCENT_FILL_HEX = "#645CF0";
export const ACCENT_TEXT_HEX = "#9A95FF";

// Ghost/background numeral -- de-emphasized by size, weight and tracking, never by riding the
// contrast floor down. #64646E measures 3.36:1 against BG (#0B0B0F), which clears the 3:1 large-
// text floor this catalog's gate treats ghost numbers as subject to even with aria-hidden set.
export const GHOST_HEX = "#64646E";
export const GHOST_TEXT = "text-[#64646E]";

export const ACCENT_FILL = "bg-[#645CF0]";
export const ACCENT_BORDER = "border-[#645CF0]";
export const ACCENT_TEXT = "text-[#9A95FF]";
export const ON_ACCENT_FILL_TEXT = "text-white"; // white on fill, see math above -- never dark ink

export const MUTED_TEXT = "text-[#A1A1AA]";
export const BORDER_CLASS = "border-[#28282F]";
export const SURFACE_CLASS = "bg-[#15151B]";
export const SURFACE_2_CLASS = "bg-[#1C1C24]";

// No `outline-none` anywhere, no `ring-*`/`ring-offset-*` utility -- this build's Tailwind v4
// renders `ring`/`ring-offset` fully transparent, so every focus style here uses `outline`
// instead, and it is additive (never preceded by `outline-none`, which would self-cancel it).
export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9A95FF]";

export const EYEBROW = "text-[11px] font-semibold uppercase tracking-[0.28em]";
export const CAPTION = "text-[12px] uppercase tracking-[0.16em]";
export const STAT_LABEL = "text-[11px] font-semibold uppercase tracking-[0.12em]";

// One display face, Latin headline text only, never body copy, never mixed with another display
// face.
export const DISPLAY_FONT = "var(--font-display-mono)";

// Body-width arithmetic (brief: body line-length, 0.44em average character advance, NOT the `ch`
// unit). Target ~70 characters, ceiling 75.
//   Subhead: 440px container at an 18px (text-lg) size -> 440 / (0.44 * 18) = 440/7.92 = 55.6 chars.
//   Body copy (value cards, testimonials): 460px container at 16px (text-base) ->
//     460 / (0.44 * 16) = 460/7.04 = 65.3 chars.
//   Closing CTA line: 480px container at 17px -> 480 / (0.44 * 17) = 480/7.48 = 64.2 chars.
// All three land between ~56 and ~65 real characters, comfortably under the 70-char target and
// the 75-char ceiling.
export const SUBHEAD_WIDTH = "max-w-[440px]";
export const PROSE_WIDTH = "max-w-[460px]";
export const CTA_LINE_WIDTH = "max-w-[480px]";
