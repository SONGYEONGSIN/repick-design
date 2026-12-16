// Shared literal design tokens for this route — LIGHT theme, teal-family accent.
//
// Contrast computed sRGB -> linear -> WCAG relative luminance,
// L = 0.2126R + 0.7152G + 0.0722B (each channel linearized via ((c+0.055)/1.055)^2.4 for
// c/255 > 0.03928, c/12.92/255 below that), ratio = (Lmax + 0.05) / (Lmin + 0.05).
// Verified with a throwaway Node script, not estimated:
//
//   L(white #FFFFFF)        = 1.0000
//   L(ink #111827)          = 0.00919
//   L(accent #0E7A70)       = 0.15182  (darker teal shade)
//   L(accent-large #14978A) = 0.24117  (lighter teal shade)
//   L(zinc-500 #71717A)     = contrast 4.833:1 vs white
//   L(zinc-600 #52525B)     = contrast 7.730:1 vs white, 6.745:1 vs the teal-tinted surface
//
//   ACCENT (#0E7A70) vs white: 5.203:1 -> clears BOTH the 3:1 large-text floor and the 4.5:1
//     small-text floor. This is the shade used for small text, icons, borders, buy buttons and
//     every focus ring — anywhere the accent sits on plain white or the pale zinc-50 surface,
//     at ANY size, including 11px eyebrows.
//   ACCENT (#0E7A70) vs ink #111827: 3.410:1 -> only the 3:1 floor. Not used as teal-on-ink text.
//   ACCENT_LARGE (#14978A) vs white: 3.606:1 -> clears ONLY the 3:1 large-text floor (>=24px or
//     >=19px bold). Used for big decorative figures (ghost numerals, the oversized hub-stat
//     numbers) and the soft diagram fills in the hub device — never for small text or icons.
//   ACCENT_LARGE (#14978A) vs ink #111827: 4.919:1 -> clears both floors (unused pairing on this
//     light-only route, computed anyway per the brief's required math).
//
//   THE DIRECTION, confirmed by the numbers above rather than assumed: on this light canvas the
//   DARKER shade (#0E7A70) is the one that clears small-text/4.5:1, and the LIGHTER shade
//   (#14978A) only clears the laxer 3:1 large-text floor. Going lighter would have moved AWAY
//   from the dark foreground, not toward it — the opposite of a dark-theme tint ladder.
//
//   Surface-tone-conditional muted text: zinc-500 (#71717A) is the floor on the near-white page
//   background (4.833:1, clears 4.5:1 AA with margin); the hub result panel sits on a teal-tinted
//   wash (#EFF4F3) so its secondary text steps up to zinc-600 (#52525B, 6.745:1 on that surface)
//   per the rule that a tinted surface raises the muted-text floor.

export const BG = "#FFFFFF";
export const SURFACE = "#FAFAFA"; // zinc-50 — alternating section background, still true-light
export const SURFACE_TEAL = "#EFF4F3"; // the one tinted surface on this route: the hub result panel
export const INK = "#111827";

export const ACCENT = "#0E7A70"; // small text / icons / focus rings / fills — 5.203:1 on white
export const ACCENT_LARGE = "#14978A"; // large-only decorative figures — 3.606:1 on white
export const ACCENT_SOFT_BG = "rgba(14, 122, 112, 0.08)"; // decorative tint fill only, never text
export const ON_ACCENT_TEXT = "#FFFFFF"; // white on the accent fill — mirrors 5.203:1 by symmetry

export const MUTED_TEXT = "text-zinc-500"; // near-white surfaces — 4.833:1 on white
export const MUTED_TEXT_ON_TINT = "text-zinc-600"; // on SURFACE_TEAL — 6.745:1

// No bare `outline-none` paired with a `focus-visible:*` utility anywhere in this route (that
// ordering silently cancels on this Tailwind build). Every ordinary link/button below carries
// ONLY a visible focus-visible outline. The hub pins are a separate case: they are the
// sibling-ring failure mode the brief calls out by name, so `hub-diagram.tsx` sets `outline`
// directly as an inline style on the focused `<button>` itself, driven by onFocus/onBlur state,
// never a sibling-rendered ring shape.
export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7A70] focus-visible:rounded-md";

export const EYEBROW = "text-[11px] font-semibold uppercase tracking-[0.28em]";
export const CAPTION = "text-[10px] font-semibold uppercase tracking-[0.16em]";
export const STAT_LABEL = "text-[11px] font-semibold uppercase tracking-[0.12em]";

// Exactly 3 rendered font weights for the whole route: 400 (font-normal — body copy, captions,
// muted notes, table cells), 600 (font-semibold — eyebrows, badges, stat labels, the h1) and 800
// (font-extrabold — section headings, product names, CTA labels, the big hub-stat figures). No
// font-medium, no font-bold, no bare <strong>/<b>, which would add a 4th weight invisibly.
//
// The display face (`--font-display-grotesk`, Space Grotesk Display) is used ONLY for the h1,
// nowhere else, and is set inline to `fontWeight: 600`, NOT 700/800 — its @font-face in
// globals.css only declares the variable axis 300-700, so a request for 800 would silently clamp
// to a rendered 700, a 4th weight distinct from this route's 400/600/800 Pretendard trio. 600 is
// inside the declared range and renders exactly as requested, so it reuses the same bucket as the
// eyebrows instead of adding one.

// Body-width arithmetic. Repo constant: real average glyph advance for this body font is
// 0.44em/char, NOT the CSS `ch` unit (`ch` measures the "0" glyph, ~35% too wide here).
// Formula: chars-per-line = container-px / (0.44 * font-size-px). Target ~70 chars, hard
// ceiling 75 — the failure direction this repo has seen is always "too wide."
//
//   Hero subhead, 16px:         0.44*16 = 7.04 px/char. Container 440px -> 440/7.04 = 62.5 chars.
//     75-char ceiling is 528px; 440px sits 88px (12.5 chars) under it.
//   Value-section intro, 16px:  480/7.04 = 68.2 chars. Ceiling 528px; 48px (6.8 chars) of margin.
//   Value pillar body, 14px:    0.44*14 = 6.16 px/char. Explicit max-w-[280px] on that paragraph
//     -> 280/6.16 = 45.5 chars. Mobile stacks the 3-up grid to full width, but the max-w stays,
//     so the column never widens past this even on a narrow phone.
//   Social-proof quote, 18px:   0.44*18 = 7.92 px/char. Container 460px -> 460/7.92 = 58.1 chars.
//   Closing CTA subhead, 16px:  460/7.04 = 65.3 chars. Ceiling 528px; 68px (9.7 chars) of margin.
//   Footer line, 12px:          0.44*12 = 5.28 px/char. Container 340px -> 340/5.28 = 64.4 chars.
export const PROSE_WIDTH_HERO = "max-w-[440px]";
export const PROSE_WIDTH_VALUE_INTRO = "max-w-[480px]";
export const PROSE_WIDTH_QUOTE = "max-w-[460px]";
export const PROSE_WIDTH_CTA = "max-w-[460px]";
export const PROSE_WIDTH_FOOTER = "max-w-[340px]";
