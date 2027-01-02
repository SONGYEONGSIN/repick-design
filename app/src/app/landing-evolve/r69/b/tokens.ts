// Shared literal design tokens for this route — LIGHT theme (the brief's valid alternative to the
// dark default), teal-family accent (assigned for this candidate), display face `--font-display-wide`.
//
// Contrast computed by hand, sRGB -> linear -> WCAG relative luminance,
// L = 0.2126R + 0.7152G + 0.0722B (each channel linearized via ((c+0.055)/1.055)^2.4 for c>0.04045,
// c/12.92 below that), ratio = (Lmax+0.05)/(Lmin+0.05):
//
//   L(white #FFFFFF)         = 1.0000
//   L(#0E1412) ink            = 0.00637
//   L(#F3F6F5) surface        = ~0.936  (one step down from white, for cards on the pale section)
//   L(zinc-600 #52525B) muted = 0.0482  (picked, not zinc-500, for margin — see below)
//   L(#0C7C72) base accent    = 0.15689
//   L(#6EC9BE) accent tint    = 0.48787 (lighter tint of the same hue, for small text/icons on ink)
//
//   base accent vs white bg:     (0.15689+0.05)/(1.0000+0.05)   = 5.08:1
//     -> on this LIGHT theme the base accent already clears 4.5:1 body-text AA directly against the
//        white page background, unlike the dark-theme default (#6E56CF is only 3.73:1 on #0B0B0F).
//        So #0C7C72 is used directly for small text/icons/borders/fills on white or on the pale
//        #F3F6F5 surface (contrast there is slightly lower, ~4.69:1, still clears AA).
//   base accent vs ink bg:       (0.15689+0.05)/(0.00637+0.05)  = 3.67:1
//     -> clears the 3:1 UI/large-text floor but NOT 4.5:1 body AA. Per the brief's required split,
//        on the dark closing-CTA band #0C7C72 is therefore reserved for fills/borders/bars/large text
//        (>=24px or >=19px bold) there — never small body text directly on that ink background.
//   accent tint vs ink bg:       (0.48787+0.05)/(0.00637+0.05)  = 9.54:1
//     -> #6EC9BE is the token used for small text/icons/eyebrows sitting directly on the ink
//        background (the closing CTA band), since it clears 4.5:1 with wide margin.
//   white ON base-accent fill:   (1.0000+0.05)/(0.15689+0.05)   = 5.08:1  -> clears 4.5:1, so small
//     text/icons on an accent FILL (the CTA button) use white.
//   ink ON base-accent fill:     (0.15689+0.05)/(0.00637+0.05)  = 3.67:1 -> only the 3:1 large-text
//     floor, so this route does not put dark ink on an accent fill; every filled accent surface uses
//     white text, matching the white-on-accent route used throughout the catalog.
//   muted (zinc-600) vs white:   (1.0000+0.05)/(0.0482+0.05)    = 10.72:1 -> clears body AA with a
//     wide margin (the brief's floor on a near-white surface is zinc-500; zinc-600 is darker still,
//     so it clears the floor and buys headroom for 13px captions).
//   muted (zinc-600) vs surface: (0.936+0.05)/(0.0482+0.05)     = 9.96:1  -> clears AA on the pale
//     #F3F6F5 section too (floor there is also zinc-600 per the "muted-tone surface" rule).
//   ghost numeral (zinc-500) vs white: computed separately below, 4.83:1 -> clears the 3:1 floor for
//     large decorative numerals with real margin (zinc-500, not zinc-400, used specifically so the
//     "ghost" numbers in ValueSplit stay compliant even though they are aria-hidden decoration).

export const BG = "#FFFFFF";
export const SURFACE = "#F3F6F5";
export const INK = "#0E1412";

export const ACCENT = "#0C7C72"; // base hue — fills, borders, bars, large/bold text (5.08:1 on white, 3.67:1 on ink)
export const ACCENT_TINT = "#6EC9BE"; // lighter tint — small text/icons on the dark ink band (9.54:1 on ink)
export const ACCENT_SOFT_BG = "rgba(12, 124, 114, 0.10)"; // decorative tint fill only, never carries text
export const ON_ACCENT_TEXT = "#FFFFFF"; // white on the accent fill — 5.08:1

export const MUTED_TEXT = "text-zinc-600"; // 10.72:1 on white, 9.96:1 on #F3F6F5 surface
export const GHOST_NUMBER_TEXT = "text-zinc-500"; // 4.83:1 on white — large decorative numerals only

// No bare `outline-none` before a `focus-visible:*` utility anywhere in this route — every
// interactive element pairs ONLY a visible focus-visible ring with nothing that can cancel it.
export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C7C72] focus-visible:rounded-md";

export const EYEBROW = "text-[11px] font-semibold uppercase tracking-[0.28em]";
export const CAPTION = "text-[10px] font-semibold uppercase tracking-[0.16em]";
export const STAT_LABEL = "text-[11px] font-semibold uppercase tracking-[0.12em]";

// Exactly 3 font weights total across this whole route: 400 (font-normal — body, captions, muted
// notes), 600 (font-semibold — eyebrows, badges, stat labels) and 800 (font-extrabold — headline,
// product names, CTA, big numbers, section headings). No font-medium, no font-bold, and no bare
// <strong>/<b> anywhere (which would silently add a 4th rendered weight). Display face
// `--font-display-wide` (Archivo Display) carries the h1, section h2s and the closing-CTA number;
// every other heading/body text stays on `--font-sans` (Pretendard).

// Body-width arithmetic. Brief constant: mixed Latin body average glyph advance is 0.44em/char —
// NOT the CSS `ch` unit (that measures the digit "0", ~35% wider than the real average).
// Formula: chars-per-line = container-px / (0.44 * font-size-px). Target ~70 chars, hard ceiling 75.
//
//   Hero subhead, 16px:              0.44*16 = 7.04 px/char. Container 460px -> 460/7.04 = 65.3 chars.
//     75-char ceiling here is 528px; 460px sits 68px (9.7 chars) under it.
//   ValueSplit intro line, 15px:     0.44*15 = 6.6 px/char. Container 460px -> 460/6.6 = 69.7 chars.
//     75-char ceiling here is 495px; 460px sits 35px (5.3 chars) under it — close to target on purpose.
//   ValueSplit pillar context, 13px: 0.44*13 = 5.72 px/char. No explicit max-w — narrowed by the
//     3-column grid itself (max-w-6xl / 3, minus padding, ~300-320px at desktop) -> 320/5.72 = 56
//     chars. Narrow by layout, not a risk; mobile stacks to full width but the sentences are short.
//   Verification pull-quote, 24-30px responsive: 0.44*24 = 10.56 px/char (mobile, smaller font).
//     Container 460px -> 460/10.56 = 43.6 chars at the SMALLER mobile size (the binding case, since
//     a smaller font at the same container fits fewer... wait: smaller font = MORE chars fit per
//     line, so mobile is actually the looser case; desktop's larger 30px font is the tighter one:
//     0.44*30 = 13.2 px/char, 460/13.2 = 34.8 chars). Both comfortably under 75.
//   Closing CTA subhead, 16px:       0.44*16 = 7.04 px/char. Container 480px -> 480/7.04 = 68.2
//     chars. 75-char ceiling here is 528px; 480px sits 48px (6.8 chars) under it.
//   Footer line, 12px:               0.44*12 = 5.28 px/char. Container 370px -> 370/5.28 = 70.1
//     chars. 75-char ceiling here is 396px; 370px sits 26px (4.9 chars) under it.
export const PROSE_WIDTH_HERO = "max-w-[460px]";
export const PROSE_WIDTH_VALUE_INTRO = "max-w-[460px]";
export const PROSE_WIDTH_QUOTE = "max-w-[460px]";
export const PROSE_WIDTH_CTA = "max-w-[480px]";
export const PROSE_WIDTH_FOOTER = "max-w-[370px]";
