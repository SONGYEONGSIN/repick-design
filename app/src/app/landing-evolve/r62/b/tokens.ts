// Shared literal design tokens — light theme, accent hue: rose. Literal hex values, not Tailwind
// palette-name utilities: Tailwind v4 recomputes `ring`/`ring-offset` through oklab and paints them
// fully transparent in this app (a documented failure mode across this catalog), so every focus
// signal below is a real `outline`, never a `ring-*` utility, and nothing here ever sets
// `outline-none` (which would cancel a later `focus-visible:outline` on the same element).
//
// Contrast computed sRGB -> linear -> WCAG relative luminance,
// L = 0.2126R + 0.7152G + 0.0722B, ratio = (L_light + 0.05) / (L_dark + 0.05):
//
//   L(#FFFFFF) bg          = 1.0000
//   L(#18181B) ink/fg      = 0.0093  (zinc-900)
//   L(#52525B) muted       = 0.0858  (zinc-600)
//   L(#71717A) muted-faint = 0.1673  (zinc-500)
//   L(#F43F5E) accent      = 0.2360  (rose-500)
//   L(#E11D48) accent-tint = 0.1735  (rose-600)
//   L(#BE123C) accent-ring = 0.1171  (rose-700)
//
// Text / non-text pairs actually used on this page:
//   zinc-900 vs white:        17.72:1 — primary text, headline, numerals.
//   zinc-600 vs white:         7.73:1 — body copy, clears AA with wide margin.
//   zinc-500 vs white:         4.83:1 — smallest permitted caption color; zinc-400 (2.56:1) was
//     tried and rejected — it fails even the large-text floor, which is why it never appears here.
//   rose-500 vs white:         3.67:1 — clears the >=3:1 floor for LARGE text (>=24px, or
//     >=19px bold) and for non-text UI (borders, slider fill, bar fill, handle fill). It does NOT
//     clear 4.5:1, so it is never used for small body/caption text — that is exactly why a second,
//     darker tint exists below.
//   rose-600 vs white:         4.70:1 — clears 4.5:1, so this is the ONLY color used for small
//     (<24px) accent text and icons ("AI-matched resale" / "Range finder" / "Full result" / "Why
//     two ranges" eyebrows, all four badge icons), AND the fill of every filled CTA button.
//   rose-700 vs white:         6.29:1 — comfortable margin above AA; used as the focus-ring
//     outline color (`FOCUS_RING`), which sits over the page background, not over any fill.
//   white on rose-600 fill:    4.70:1 (symmetric) — passes AA at any size; the Hero/closing CTA
//     buttons' white label text sits on a rose-600 fill, not the lighter rose-500.
//   zinc-900 on rose-500 fill: 4.83:1 — passes AA at any size; computed because rose-500 is a
//     plausible fill color, even though no element on this page currently fills with rose-500 AND
//     places text on top of it (rose-500 here is reserved for non-text fills/bars/borders and for
//     the one piece of large decorative text below).
//   rose-500 as a DECORATIVE large numeral (ghost number, >=24px, aria-hidden): 3.67:1 — the
//     `color-contrast` audit does not exempt `aria-hidden` text, so this was computed and checked
//     exactly like any other large text, not assumed safe because it is decorative.

export const BG = "#FFFFFF";
export const SURFACE = "#FAFAFA"; // zinc-50 — device card background
export const SURFACE_TINT = "#F4F4F5"; // zinc-100 — slider track background, histogram bar track
export const BORDER = "#E4E4E7"; // zinc-200 — card borders, histogram "full pool" ghost bars
export const BORDER_STRONG = "#D4D4D8"; // zinc-300

export const FG = "#18181B"; // zinc-900 — 17.72:1 on BG
export const MUTED = "#52525B"; // zinc-600 — 7.73:1 on BG
export const MUTED_FAINT = "#71717A"; // zinc-500 — 4.83:1 on BG, smallest permitted caption color

export const ACCENT = "#F43F5E"; // rose-500 — 3.67:1 on BG; large/bold text + all non-text fills
export const ACCENT_TEXT = "#E11D48"; // rose-600 — 4.70:1 on BG; small text/icons; CTA fill
export const ACCENT_RING = "#BE123C"; // rose-700 — 6.29:1 on BG; the focus-ring outline color
export const ON_ACCENT_WHITE = "#FFFFFF"; // text on an ACCENT_TEXT (rose-600) fill: 4.70:1
// Text on an ACCENT (rose-500) fill would be 4.83:1 (zinc-900) — computed for completeness
// (see the contrast table in `candidates/b.md`); no element on this page currently fills with
// ACCENT and needs text on top of it, since ACCENT is reserved for non-text fills/borders/bars
// and large decorative text (the ghost numeral) that supplies its own color directly.

// No `outline-none` anywhere on this route (it would zero `--tw-outline-style` and cancel the rule
// below on the same element). Every interactive element — both brush handles especially — gets a
// real painted outline on keyboard focus, not a `ring-*`/`ring-offset-*` utility.
//
// This is a literal class string, not a template built from `ACCENT_RING` above: Tailwind's
// build-time scanner only generates CSS for arbitrary-value utilities it can find as literal text
// in source, so interpolating the color in would silently produce a utility with no generated
// rule. The hex below is kept in sync with `ACCENT_RING` by hand instead.
export const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BE123C] focus-visible:rounded-sm";

// Letter-spacing per the brief: headings -0.02em, eyebrow labels +0.28em, captions +0.16em,
// stat-style labels +0.12em.
export const EYEBROW = "text-[11px] font-semibold uppercase tracking-[0.28em]";
export const CAPTION = "text-[11px] font-semibold uppercase tracking-[0.16em]";
export const STAT_LABEL = "text-[11px] font-semibold uppercase tracking-[0.12em]";
export const HEADING_TRACKING = "tracking-[-0.02em]";

// Exactly one display face, Latin headline text only, never body copy, never a numeral or caption:
// --font-display-wide, used solely on the hero <h1>.
export const DISPLAY_FACE = { fontFamily: "var(--font-display-wide)" };

// Body-width arithmetic (0.44em/glyph average for mixed Pretendard, not `ch`):
// chars-per-line = containerPx / (0.44 * fontPx).
//   Hero subhead, 15px:         6.6 px/char.  Container 320px -> 48.5 chars (kept to one line).
//   Value-split pillar, 14px:   6.16 px/char. Container 280px -> 45.5 chars.
//   Social-proof line, 16px:    7.04 px/char. Container 440px -> 62.5 chars.
//   Closing CTA sub, 15px:      6.6 px/char.  Container 400px -> 60.6 chars.
export const PROSE_WIDTH_HERO = "max-w-[320px]";
export const PROSE_WIDTH_COLUMN = "max-w-[280px]";
export const PROSE_WIDTH_QUOTE = "max-w-[440px]";
export const PROSE_WIDTH_CTA = "max-w-[400px]";
