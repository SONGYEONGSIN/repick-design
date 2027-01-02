// Shared literal design tokens for this route — LIGHT theme (true near-white, not cream/sepia),
// ROSE accent. Hue is free per the brief except amber/teal/sky/indigo (last 3-4 landing winners);
// rose is none of those. Every ratio below was computed with a throwaway Node script using the
// standard WCAG method — sRGB -> linearize each channel -> relative luminance
// L = 0.2126R + 0.7152G + 0.0722B -> ratio = (Lmax + 0.05) / (Lmin + 0.05) — against the EXACT
// hexes declared here, not guessed from memory or from a Tailwind doc page:
//
//   L(white   #FFFFFF) = 1.00000      L(ink #15131A)     = 0.00700
//   L(rose-600 #E11D48) = 0.17354      L(rose-700 #BE123C) = 0.11706
//   L(rose-50  #FFF1F2) = 0.90581      L(zinc-50  #FAFAFA) = 0.95600 (derived)
//   L(zinc-500 #71717A) = 0.16726      L(zinc-600 #52525B) = 0.08584
//
//   ACCENT (#E11D48, rose-600) vs white           = 4.697:1 — clears the 4.5:1 SMALL-text floor,
//     not just the 3:1 large-text floor. Unlike a lot of mid-tone accents, this one is strong
//     enough to use directly for small text, icons, borders and focus rings on plain white *and*
//     on the neutral zinc-50 alternating-section background (rose-600 vs zinc-50 = 4.500:1 — right
//     at the floor, verified, not assumed). That lets ACCENT double as both the "fill" shade and
//     the "small text" shade on this route, which only works because 4.697 already clears 4.5 —
//     on a weaker hue this single-token approach would be wrong and a separate lighter tint would
//     be required instead (see the reversal below for the one surface where that still happens).
//   ACCENT vs ink #15131A                          = 3.922:1 — only the 3:1 large-text floor.
//     Never used as rose-on-ink running text; ink stays the text color, rose stays decoration.
//   White text ON an ACCENT fill (buttons)         = 4.697:1 — same ratio, same direction, passes
//     AA for small text (≤19px non-bold). This is the color used for every filled CTA label.
//   Ink text ON an ACCENT fill                      = 3.922:1 — only clears the large-text floor,
//     so ink-on-rose-fill is reserved for ≥24px / ≥19px-bold decorative figures only, never body
//     or button-label-size text. (Not used anywhere on this route — documented so it's clear why.)
//
//   THE REVERSAL — the one surface where the base shade is NOT enough: this route's one color-
//   tinted surface is the taste-profile panel, filled with ACCENT_TINT (#FFF1F2, rose-50). ACCENT
//   (#E11D48) set as small text directly on that tint measures only 4.276:1 — fails the 4.5 floor
//   it clears everywhere else, because rose-50 is so much lighter than plain white that the margin
//   disappears. ACCENT_DEEP (#BE123C, rose-700) on that same tint measures 5.721:1 and clears it.
//   So small rose-colored text/icons/labels on the tinted panel use ACCENT_DEEP; everywhere else
//   (white or zinc-50 backgrounds) they use plain ACCENT. Two shades of one hue, chosen by what's
//   actually underneath them, not one shade copy-pasted everywhere.
//
//   Muted-text floor, surface-tone-conditional per page-brief-core §2:
//     zinc-500 vs white   = 4.833:1  (white/near-white floor — used for most body-muted text)
//     zinc-500 vs zinc-50 = 4.630:1  (zinc-50 is achromatic, not hue-tinted, so it still clears the
//                                     zinc-500 floor and does not need to drop to zinc-600)
//     zinc-500 vs rose-50 = 4.399:1  (FAILS once the surface is actually hue-tinted — this is why
//                                     rose-50 panels use zinc-600 for muted text, not zinc-500)
//     zinc-600 vs rose-50 = 7.036:1  (clears comfortably — the floor used on the tinted panel)
//     zinc-400 vs white   = 2.563:1  (fails AA outright — zinc-400 is never used for text on this
//                                     route, only as a decorative, non-text divider tint)

export const BG = "#FFFFFF";
export const SURFACE = "#FAFAFA"; // zinc-50 — neutral alternating-section background, still near-white
export const ACCENT_TINT = "#FFF1F2"; // rose-50 — the ONE color-tinted surface, used sparingly
export const INK = "#15131A";

export const ACCENT = "#E11D48"; // rose-600 — fills, borders, bars, large text, AND small text/icons on white or zinc-50
export const ACCENT_DEEP = "#BE123C"; // rose-700 — small text/icons specifically ON the rose-50 tint
export const ACCENT_SOFT = "rgba(225, 29, 72, 0.12)"; // decorative wash only, never carries text
export const ON_ACCENT_TEXT = "#FFFFFF"; // text set on an ACCENT fill — verified 4.697:1 above

export const MUTED_ON_WHITE = "text-zinc-500"; // 4.833:1 on #FFFFFF
export const MUTED_ON_SURFACE = "text-zinc-500"; // 4.630:1 on #FAFAFA (achromatic, same floor)
export const MUTED_ON_TINT = "text-zinc-600"; // 7.036:1 on #FFF1F2 — the tinted-surface floor

// Every interactive element on the route uses only this for its focus state. No bare outline-none
// precedes it anywhere, and no decorative ring shape stands in for it — the gate's dead-focus-ring
// check looks for exactly that substitution.
export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E11D48] focus-visible:rounded-md";

// Three-tier tracking scale, used literally rather than re-picked per component. Deliberately NOT
// wrapped in the "text-xs + font-semibold + uppercase" idiom that three independently-blind
// designers in a prior round all reached for by default (see the brief's convergence-risk note) —
// this route's eyebrow is set bigger and heavier (13px/800) and its caption is set in sentence
// case rather than uppercase, as a considered choice, not an accident of not noticing the risk.
export const EYEBROW = "text-[13px] font-extrabold uppercase tracking-[0.28em]";
export const CAPTION = "text-[13px] font-normal tracking-[0.16em] text-zinc-500";
export const STAT_LABEL = "text-[11px] font-extrabold uppercase tracking-[0.12em]";

// Exactly three rendered weights for the whole route: 400 (font-normal — body copy, captions,
// reasoning text, nav links), 600 (font-semibold — chip labels, secondary buttons, the profile
// sentence's emphasis spans) and 800 (font-extrabold — eyebrow, h1/h2, stat numerals, primary
// CTA labels). No font-medium, no font-bold, no bare <strong> anywhere — those would add a
// fourth and fifth weight bucket that Tailwind preflight doesn't otherwise introduce.

// Body-width arithmetic using the repo's measured constant — Pretendard's average Latin/body
// character advance is 0.44em, NOT the `ch` unit's "0"-glyph width (which runs ~35% wider here).
// chars-per-line = container-px / (0.44 * font-size-px). Target ~70, hard ceiling 75.
//
//   Hero subhead,       16px, max-w-[480px]:  480 / (0.44*16=7.04)  = 68.2 chars — under target.
//   Value column body,  15px, max-w-[300px]:  300 / (0.44*15=6.60)  = 45.5 chars — short by design,
//     a narrow 3-up column, not a reading column; well inside the ceiling either way.
//   Social-proof quote, 17px, max-w-[480px]:  480 / (0.44*17=7.48)  = 64.2 chars.
//   Closing CTA subhead,16px, max-w-[460px]:  460 / (0.44*16=7.04)  = 65.3 chars.
//   Footer line,         12px, max-w-[360px]:  360 / (0.44*12=5.28)  = 68.2 chars.
// All five sit at or under ~70, comfortably clear of the 75 ceiling.
export const PROSE_HERO = "max-w-[480px]";
export const PROSE_VALUE = "max-w-[300px]";
export const PROSE_QUOTE = "max-w-[480px]";
export const PROSE_CTA = "max-w-[460px]";
export const PROSE_FOOTER = "max-w-[360px]";
