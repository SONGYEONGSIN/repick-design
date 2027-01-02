// Design tokens for r82/b — "Triple Check": a light theme with a lime accent (hue diversified
// away from r79 sky / r80 blue / r81 amber per this round's assignment).
//
// Contrast computed by hand, sRGB -> linearized -> WCAG relative luminance (L), then
// contrast = (Lmax + 0.05) / (Lmin + 0.05). Lime is a LIGHT/high-luminance hue, which inverts the
// usual pattern: on a dark page a saturated accent is usually too DARK for small text and needs a
// brighter tint; on this light page the saturated accent is too BRIGHT for small text and needs a
// DARKER tint instead. Both tiers below are real derivations of the same lime hue, not unrelated
// colors.
//
//   L(white bg #FFFFFF)         = 1.0
//   L(ink #0B0B0F)              = 0.00335
//   L(muted #52525B, zinc-600)  = 0.0521   (used on tinted surfaces per the zinc-600 floor)
//   L(accent fill #65A30D)      = 0.2901
//   L(accent text #3F6212)      = 0.0984
//
//   ACCENT FILL (#65A30D) vs white page bg:            (0.2901+0.05)/(0+.05... )
//     = (0.2901+0.05)/(0.00335+0.05) is NOT the bg pairing — the bg pairing is vs white (L=1):
//     (1+0.05)/(0.2901+0.05) = 3.09:1 — clears the >=3:1 large-text/non-text floor ONLY. This is
//     why #65A30D is used for fills/borders/bars/large (>=24px, or >=19px bold) text, never body
//     copy.
//   ACCENT TEXT (#3F6212, a darker tint of the same hue) vs white page bg:
//     (1+0.05)/(0.0984+0.05) = 7.08:1 — clears AA at every size, used for small accent-colored
//     text, icons, and the focus ring.
//   WHITE text ON the #65A30D accent fill:              (1+0.05)/(0.2901+0.05) = 3.09:1 — large
//     text / non-text only. White-on-this-accent FAILS small body text.
//   DARK INK (#0B0B0F) text ON the #65A30D accent fill: (0.2901+0.05)/(0.00335+0.05) = 6.37:1 —
//     clears AA at every size. Dark ink is therefore the text color used on every filled-accent
//     surface here (the inverse of the brief's own default-violet example, where dark ink only
//     clears the large-text floor and white is the safe small-text choice — confirms the math is
//     hue-direction-dependent, not a fixed rule).
//   MUTED (#52525B, zinc-600) vs white bg:              (1+0.05)/(0.0521+0.05) = 10.27:1
//   INK (#0B0B0F) vs white bg:                          (1+0.05)/(0.00335+0.05) ≈ 19.7:1
//
// Per the brief's recommended (optional) direction: the PRIMARY CTA stays neutral ink-black with
// white text (huge, unambiguous contrast) rather than accent-filled — lime is reserved for
// toggle/badge/border/focus-ring use, which reads as more disciplined near-monochrome than an
// accent-filled primary action.
export const BG = "#FFFFFF";
export const SURFACE = "#FAFAFA"; // zinc-50, section-band alt background
export const CARD = "#FFFFFF";
export const BORDER = "#E4E4E7"; // zinc-200
export const INK = "#0B0B0F";
export const MUTED = "#52525B"; // zinc-600 — used everywhere (clears the stricter tinted-surface floor too)

export const ACCENT = "#65A30D"; // lime-600 — fills, borders, bars, large/bold text, non-text
export const ACCENT_TEXT = "#3F6212"; // lime-800 — small text, icons, focus ring
export const ACCENT_SOFT = "#ECFCCB"; // lime-100 — pale tint fill for badges (ink text on top)
export const ON_ACCENT_INK = "#0B0B0F"; // text color to use ON the #65A30D accent fill — never white

export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3F6212]";
// Variant for controls already sitting on a filled accent (#65A30D) surface — inverted to ink so
// the ring doesn't wash out against its own fill.
export const FOCUS_RING_ON_ACCENT =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B0B0F]";
// Variant for controls on the ink-black primary CTA.
export const FOCUS_RING_ON_INK =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

export const EYEBROW = "text-[12px] font-semibold uppercase tracking-[0.28em]";
export const CAPTION = "text-[11px] font-semibold uppercase tracking-[0.16em]";
export const STAT_LABEL = "text-[11px] font-semibold uppercase tracking-[0.12em]";
export const FIG_CAPTION = "text-[12px] font-normal tracking-[0.04em]";

// One allow-listed display face, Latin headline text only — never body copy, never mixed with a
// second display variable anywhere in this route.
export const DISPLAY_FONT = "var(--font-display-grotesk)";

// Body-width arithmetic (brief formula, NOT the `ch` unit — see design-principles.md):
// chars-per-line = containerPx / (0.44 * fontSizePx). Target ~65-68 chars, hard ceiling 75.
//   480px @ 16px body copy -> 480 / (0.44*16) = 480/7.04  = 68.2 chars
//   490px @ 18px hero sub  -> 490 / (0.44*18) = 490/7.92  = 61.9 chars
//   400px @ 14px captions  -> 400 / (0.44*14) = 400/6.16  = 64.9 chars
// All comfortably under the 70-char target, nowhere near the 75-char ceiling.
export const PROSE_480 = "max-w-[480px]";
export const PROSE_490 = "max-w-[490px]";
export const PROSE_400 = "max-w-[400px]";
