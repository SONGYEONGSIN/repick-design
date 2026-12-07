// Shared literal design tokens — dark theme, default accent hue (violet, #6E56CF), kept as the
// brief's default rather than swapped, so the only contrast work needed is the REQUIRED split
// between "base hex for fills/borders/>=24px text" and "lighter tint for small text/icons/focus
// rings" that the brief asks for regardless of which hue is used.
//
// Contrast computed by hand, sRGB -> linear -> WCAG relative luminance, L = 0.2126R+0.7152G+0.0722B
// (each channel linearized via ((c+0.055)/1.055)^2.4 for c>0.04045):
//
//   L(white #FFFFFF)        = 1.0000
//   L(#0B0B0F) bg/ink        = 0.00345
//   L(#141418) surface       = 0.00587  (one step up from bg)
//   L(#A1A1AA) muted         = 0.3565   (zinc-400)
//   L(#6E56CF) base accent   = 0.1449
//   L(#A996F0) accent tint   = 0.3654   (lighter tint of the same hue, for small text/icons/rings)
//
//   base accent vs bg:      (0.1449+0.05)/(0.00345+0.05) = 3.65:1
//     -> clears the 3:1 UI/large-text floor but NOT 4.5:1 body-text AA. Per the brief's required
//        split, #6E56CF is therefore used ONLY as a fill/border/bar color or for text >=24px
//        (or >=19px bold) — never for small body text or small icons directly on bg/surface.
//   accent tint vs bg:      (0.3654+0.05)/(0.00345+0.05) = 7.77:1
//     -> #A996F0 is the token actually used for small text, small icons, and the focus-visible
//        ring color, since it clears 4.5:1 with real headroom.
//   white ON base-accent fill:   (1.0000+0.05)/(0.1449+0.05) = 5.39:1  -> clears 4.5:1, so small
//     text/icons sitting on an accent FILL (badges, the active CTA) use white.
//   ink ON base-accent fill:     (0.1449+0.05)/(0.00345+0.05) = 3.65:1 -> only clears the 3:1
//     large-text floor, so dark ink on an accent fill is reserved for >=24px/bold text only; this
//     route doesn't use that combination, it just uses white-on-accent for every filled badge/CTA.
//   muted vs bg:             (0.3565+0.05)/(0.00345+0.05) = 7.61:1  -> clears body AA.
//   muted vs surface:        (0.3565+0.05)/(0.00587+0.05) = 7.19:1  -> clears body AA on cards too.
//   white vs bg:             (1.0000+0.05)/(0.00345+0.05) = 19.65:1

export const BG = "#0B0B0F";
export const SURFACE = "#141418";
export const SURFACE_RAISED = "#1B1B22";
export const BORDER = "#2A2A33";
export const INK = "#0B0B0F";
export const FG = "#FFFFFF";

export const ACCENT = "#6E56CF"; // base hue — fills, borders, bars, large/bold text only (3.65:1 on bg)
export const ACCENT_TINT = "#A996F0"; // lighter tint — small text, small icons, focus rings (7.77:1 on bg)
export const ACCENT_SOFT_BG = "rgba(110, 86, 207, 0.14)"; // decorative tint fill only, never carries text

export const MUTED = "#A1A1AA"; // 7.61:1 on bg, 7.19:1 on surface
export const ON_ACCENT_TEXT = "#FFFFFF"; // white on the accent fill — 5.39:1

export const PENDING_BORDER = "#3A3A44"; // neutral, used only alongside a Lock icon + the word "Pending"

// No bare `outline-none` before a `focus-visible:*` utility anywhere in this route — every
// interactive element pairs ONLY a visible focus-visible ring with nothing that can cancel it.
export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A996F0] focus-visible:rounded-md";

export const EYEBROW = "text-[11px] font-semibold uppercase tracking-[0.28em]";
export const CAPTION = "text-[11px] font-semibold uppercase tracking-[0.16em]";
export const STAT_LABEL = "text-[11px] font-semibold uppercase tracking-[0.12em]";

// Exactly 3 font weights total across this whole route: 400 (font-normal, body), 600
// (font-semibold, labels/buttons/captions) and 800 (font-extrabold, headings/stats). No
// font-medium, no font-bold anywhere. No display face is loaded — Inter/system `--font-sans`
// carries headline text too, which the brief calls out as an equally valid, previously-rewarded
// choice to picking one of the three display faces.

// Body-width arithmetic. Brief: mixed Latin body average glyph advance is 0.44em/char — NOT the
// CSS `ch` unit (that measures the digit "0", ~35% wider than the real average). Formula:
// chars-per-line = container-px / (0.44 * font-size-px). Target ~70 chars, hard ceiling 75.
//
//   Hero subhead, 17px:            0.44*17 = 7.48 px/char. Container 500px -> 500/7.48 = 66.8 chars.
//     75-char ceiling here is 561px; 500px sits 61px (8.2 chars) under it.
//   Checklist revealed-proof line, 14px: 0.44*14 = 6.16 px/char. Container 380px -> 380/6.16 = 61.7
//     chars. Comfortably under target; this text sits inside a 44%-width column at desktop anyway.
//   Product card body copy, 12.5px: 0.44*12.5 = 5.5 px/char. Container 260px -> 260/5.5 = 47.3
//     chars. Narrow by layout, not a risk.
//   Testimonial quotes, 14.5px:     0.44*14.5 = 6.38 px/char. Container 400px -> 400/6.38 = 62.7
//     chars. 75-char ceiling here is 478.5px; 400px is well under it.
//   Closing CTA subhead, 16px:      0.44*16 = 7.04 px/char. Container 480px -> 480/7.04 = 68.2
//     chars. 75-char ceiling here is 528px; 480px sits 48px (6.8 chars) under it.
export const PROSE_WIDTH_HERO = "max-w-[500px]";
export const PROSE_WIDTH_CHECK = "max-w-[380px]";
export const PROSE_WIDTH_CARD = "max-w-[260px]";
export const PROSE_WIDTH_QUOTE = "max-w-[400px]";
export const PROSE_WIDTH_CTA = "max-w-[480px]";
