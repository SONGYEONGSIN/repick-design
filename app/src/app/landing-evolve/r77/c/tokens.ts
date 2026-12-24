// Shared literal design tokens for this route — LIGHT theme, emerald-family accent.
//
// Contrast computed sRGB -> linear -> WCAG relative luminance,
// L = 0.2126R + 0.7152G + 0.0722B (each channel linearized via ((c+0.055)/1.055)^2.4 for
// c/255 > 0.03928, c/12.92/255 below that), ratio = (Lmax + 0.05) / (Lmin + 0.05).
// Verified with a throwaway Node script, not estimated:
//
//   L(white #FFFFFF)         = 1.00000
//   L(ink #14120F)           = 0.00616
//   L(accent-600 #059669)    = 0.22865
//   L(accent-700 #047857)    = 0.14147
//   L(accent-500 #10B981)    = 0.36393  (unused — too light, see below)
//   L(zinc-500 #71717A)      = 0.16726
//   L(zinc-600 #52525B)      = 0.08584
//   L(tint wash #F2F7F4)     = 0.91930
//
//   ACCENT (#059669, emerald-600) vs white: 3.768:1 -> clears ONLY the 3:1 large-text floor
//     (>=24px or >=19px bold). Used for: fill backgrounds/chips, borders, bar/graph fills, the
//     oversized step digits, and any accent-colored text that is itself large display type (hero
//     micro-stat figures). NOT used for small text, icons, or links.
//   ACCENT (#059669) vs ink #14120F: 4.962:1 -> clears BOTH floors, i.e. dark ink set on an
//     emerald-600 fill is verified safe even at small sizes — this is the ON_ACCENT_TEXT_LARGE
//     pairing below, used for ink-on-accent-chip labels.
//   ACCENT_SMALL (#047857, emerald-700) vs white: 5.484:1 -> clears the 4.5:1 small-text floor.
//     This is the shade for every small text use: icons, focus rings, inline links, badge text,
//     eyebrow color, the "why this matched" line — anywhere accent sits on white or the zinc-50
//     surface at body/caption size.
//   White vs ACCENT_SMALL (#047857): 5.484:1 (symmetric) -> white text on an emerald-700 filled
//     button/pill clears 4.5:1, so white is the verified choice for small text ON accent fills
//     (buttons, the active filter pill, the primary CTA).
//   ACCENT_SMALL (#047857) vs ink #14120F: 3.409:1 -> only the 3:1 floor, so emerald-700 is never
//     set as body text color directly on top of the ink color (not needed anywhere in this route).
//
//   THE DIRECTION, confirmed by the numbers rather than assumed: going DARKER (700) is what buys
//   back the small-text floor on this light canvas; the base 600 shade only clears large-text/UI
//   floors, and the lighter 500 shade (2.537:1 vs white, not used anywhere) would have moved the
//   wrong way entirely.
//
//   Surface-tone-conditional muted text floor: zinc-500 (#71717A) on the near-white page
//   background clears 4.833:1 (AA for body text with margin); the quiz result panel and the
//   showcase filter bar sit on a pale emerald wash (#F2F7F4, tinted surface) where zinc-500 drops
//   to 4.461:1 (fails by a hair), so secondary text on that tint steps up to zinc-600 (#52525B),
//   which holds 7.136:1 there.

export const BG = "#FFFFFF";
export const SURFACE = "#FAFAFA"; // zinc-50 — alternating section background, still true light
export const SURFACE_TINT = "#F2F7F4"; // the one tinted surface on this route: quiz result + filter bar
export const INK = "#14120F";

export const ACCENT = "#059669"; // emerald-600 — fills/borders/bars/large text only, 3.768:1 on white
export const ACCENT_SMALL = "#047857"; // emerald-700 — small text/icons/links/focus rings, 5.484:1 on white
export const ACCENT_SOFT_BG = "rgba(5, 150, 105, 0.08)"; // decorative tint fill only, never text
export const ON_ACCENT_TEXT_SMALL = "#FFFFFF"; // white on ACCENT_SMALL fill — 5.484:1, small text safe
// Ink on ACCENT fill — verified 4.962:1, clears even the small-text floor. Computed and available
// but deliberately UNUSED in this build: the "accent in extremely small quantity" voice rule is
// satisfied entirely by ACCENT_SMALL-filled badges (match % pill) and plain ACCENT fills for
// non-text bars (step dots), so no ink-on-accent chip was needed anywhere on this route.
export const ON_ACCENT_TEXT_LARGE = INK;

export const MUTED_TEXT = "text-zinc-500"; // near-white surfaces — 4.833:1 on white
export const MUTED_TEXT_ON_TINT = "text-zinc-600"; // on SURFACE_TINT — 7.136:1

// No bare `outline-none` paired with a `focus-visible:*` utility anywhere in this route (that
// ordering silently cancels on this Tailwind build). Every interactive element carries ONLY a
// visible focus-visible outline in ACCENT_SMALL, which clears 4.5:1 against both BG and SURFACE.
export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857] focus-visible:rounded-md";

// Exactly 3 rendered font weights for the whole route: 400 (font-normal — body copy, captions,
// muted notes, table-style stats), 600 (font-semibold — eyebrows, nav, badges, buttons, the
// quiz option labels) and 800 (font-extrabold — the h1, section headings, product names, the
// oversized step digits). No font-medium, no font-bold, no bare <strong>/<b> anywhere.
//
// Display face: --font-display-wide (Archivo Display), used ONLY on the hero h1 and the four
// section h2s that are set at display scale (how-it-works, showcase, proof, closing) — never on
// small or repeated text, never mixed with the other allow-listed display face in the same
// route. Its @font-face declares weight range 100–900, so setting it to 800 inline renders
// exactly 800 — it reuses the same weight bucket as every other 800 use on the page instead of
// adding a 4th rendered weight.
export const DISPLAY_FACE = "var(--font-display-wide)";

// Body-width arithmetic. Repo constant: real average glyph advance for this body font is
// 0.44em/char, NOT the CSS `ch` unit (`ch` measures the "0" glyph digit width, which is roughly
// 35% too wide for Pretendard's actual mixed-text average). Formula used throughout this route:
// chars-per-line = container-width-px / (0.44 * font-size-px). Target ~70 chars, hard ceiling 75.
//
//   Hero subhead, 17px:            0.44*17 = 7.48 px/char. max-w-[460px] -> 460/7.48  = 61.5 chars.
//   Quiz "why this matched" line, 14px: 0.44*14 = 6.16 px/char. max-w-[300px] -> 300/6.16 = 48.7 chars.
//   Showcase section intro, 16px:  0.44*16 = 7.04 px/char. max-w-[480px] -> 480/7.04  = 68.2 chars.
//   Value-pillar body, 14px:       6.16 px/char. max-w-[240px] column -> 240/6.16 = 39.0 chars.
//   Social-proof quote, 15px:      0.44*15 = 6.6 px/char.  max-w-[460px] -> 460/6.6   = 69.7 chars.
//   Closing CTA subhead, 16px:     7.04 px/char. max-w-[440px] -> 440/7.04 = 62.5 chars.
//   Footer line, 12px:             0.44*12 = 5.28 px/char. max-w-[320px] -> 320/5.28 = 60.6 chars.
export const PROSE_HERO = "max-w-[460px]";
export const PROSE_QUIZ_REASON = "max-w-[300px]";
export const PROSE_SHOWCASE_INTRO = "max-w-[480px]";
export const PROSE_VALUE_PILLAR = "max-w-[240px]";
export const PROSE_QUOTE = "max-w-[460px]";
export const PROSE_CTA = "max-w-[440px]";
export const PROSE_FOOTER = "max-w-[320px]";
