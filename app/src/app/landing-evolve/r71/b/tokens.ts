// Shared literal tokens for this route — LIGHT theme, EMERALD accent (hue is free per the brief;
// what's mandatory is computing the contrast, which is done below instead of assumed).
//
// Method: sRGB -> linear -> WCAG relative luminance, L = 0.2126R + 0.7152G + 0.0722B, each channel
// linearized as ((c/255 + 0.055) / 1.055) ** 2.4 (or c/255/12.92 under 0.03928), then
// ratio = (Lmax + 0.05) / (Lmin + 0.05). Run through a throwaway Node script against the exact
// hexes below, not eyeballed:
//
//   L(white #FFFFFF)        = 1.00000
//   L(ink   #111827)        = 0.00919
//   L(emerald-50  #ECFDF5)  = 0.94676
//   L(emerald-600 #059669)  = 0.22865
//   L(emerald-700 #047857)  = 0.14147
//   L(zinc-500 #71717A)     = 0.16726
//   L(zinc-600 #52525B)     = 0.08584
//
//   ACCENT (#047857, emerald-700) vs white: 5.484:1 -> clears BOTH the 3:1 large-text floor and
//     the 4.5:1 small-text floor. This is the tier used for small text, icons, borders and every
//     focus ring, anywhere it sits on white or the near-white zinc-50 page background.
//   ACCENT (#047857) vs ink #111827: 3.235:1 -> only the 3:1 floor. Not used as emerald-on-ink text.
//   ACCENT_FILL (#059669, emerald-600) vs white: 3.768:1 -> clears ONLY the 3:1 large-text floor.
//     Used for large-only decorative figures (ghost pillar numbers, the big tray stat numerals)
//     and for fill backgrounds, never for small running text directly on white.
//   ACCENT_FILL (#059669) vs ink #111827: 4.708:1 -> clears the 4.5:1 small-text floor too.
//
//   THE REVERSAL this route actually hits (the brief warns white-on-fill isn't automatic once the
//   bg goes light and the hue changes): the primary CTA button fills with ACCENT_FILL
//   (#059669). White text on that fill measures 3.768:1 — fails AA for the button's 14-16px
//   label, which sits under the ~19px-bold large-text cutoff so it needs 4.5:1, not 3:1. Ink text
//   on that SAME fill measures 4.708:1 — clears it. So every accent-filled button in this route
//   is set in ink (`ON_ACCENT_FILL_TEXT`), not white, and that's a deliberate read of the number,
//   not a leftover default. Smaller, darker chip fills (the "Verified" badge, using ACCENT
//   #047857 itself as the fill) go the other way: white text on #047857 measures 5.484:1, clearing
//   AA, so those stay white (`ON_ACCENT_TEXT`). Both directions are used on this one page because
//   they sit on two different emerald values, which is the whole point of computing per-shade
//   instead of copying one answer for the whole hue.
//
//   Tinted-surface floor: the tray sits on an emerald-tinted panel (#ECFDF5, emerald-50), not pure
//   white. zinc-500 on it measures 4.588:1 — technically still over 4.5, but the repo's own rule
//   treats any tinted surface (not just achromatic near-white) as raising the floor to zinc-600,
//   so the tray's secondary text uses zinc-600 (7.338:1 on #ECFDF5) rather than riding that thin
//   a margin on a judgment call.

export const SURFACE = "#FAFAFA"; // zinc-50, alternating section background — still true light
export const SURFACE_TINT = "#ECFDF5"; // emerald-50 — the one tinted surface: the tray panel
export const INK = "#111827";

export const ACCENT = "#047857"; // small text / icons / borders / focus rings — 5.484:1 on white
export const ACCENT_FILL = "#059669"; // large-only text, big fills — 3.768:1 on white, 4.708:1 on ink
export const ACCENT_SOFT_BG = "rgba(5, 150, 105, 0.1)"; // decorative tint only, never carries text
export const ON_ACCENT_FILL_TEXT = INK; // text on ACCENT_FILL backgrounds — the reversal, see above
export const ON_ACCENT_TEXT = "#FFFFFF"; // text on ACCENT (darker, small-tier) fills

export const MUTED_TEXT = "text-zinc-500"; // near-white surfaces — 4.833:1 on plain white
export const MUTED_TEXT_ON_TINT = "text-zinc-600"; // on SURFACE_TINT — 7.338:1

// Every interactive element in this route relies on ONLY this utility for its focus state — no
// bare `outline-none` sitting before it (that pairing silently cancels on this Tailwind build) and
// no sibling-rendered ring shape, which is the other dead idiom the gate checks for. The swipe
// card's own focus indicator is set the same way the buttons are, so the ring survives the card
// swap after each decision instead of resetting to invisible.
export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#047857] focus-visible:rounded-md";

// Three-tier tracking scale from the brief, used literally instead of picking tracking values
// per-component: eyebrow labels, the figure-style captions under the deck, and the tray's stat
// labels each get exactly one of these three, never a fourth tracking value invented mid-page.
export const EYEBROW = "text-[11px] font-semibold uppercase tracking-[0.28em]";
export const CAPTION = "text-xs font-normal tracking-[0.16em] text-zinc-500";
export const STAT_LABEL = "text-[10px] font-semibold uppercase tracking-[0.12em]";

// Exactly 3 rendered weights for the whole route: 400 (font-normal — body copy, card reasoning
// text, captions), 600 (font-semibold — eyebrows, chip labels, the h1) and 800 (font-extrabold —
// section headings, product names, CTA labels, tray stat numerals). No font-medium, no font-bold,
// no bare <strong>, which would quietly add a 4th weight bucket.
//
// `--font-display-mono` is used in exactly one place on this route — the hero h1 — and nowhere
// else, so there's no second display face competing with it anywhere in the route's render tree.
// Its @font-face in globals.css declares the variable weight axis 100-800, so setting it to 800
// inline renders an actual 800, not a clamp to something lower the way a narrower axis would.

// Body-width arithmetic, using the repo's measured constant (0.44em/char average glyph advance
// for this body font — NOT the CSS `ch` unit, which tracks the "0" glyph and runs ~35% wide here).
// chars-per-line = container-px / (0.44 * font-size-px). Target ~70, hard ceiling 75 — the
// direction that's a defect is always "too wide," never "a little short."
//
//   Hero subhead, 16px:        0.44*16 = 7.04 px/char. Container 460px -> 460/7.04 = 65.3 chars.
//   Card match-reasoning line, 13px: 0.44*13 = 5.72 px/char. Container 248px -> 248/5.72 = 43.4
//     chars — short on purpose, this is sidebar-style text inside a 380px-wide card, not a column.
//   Value-split intro, 16px:  480/7.04 = 68.2 chars.
//   Social-proof quote, 15px: 0.44*15 = 6.6 px/char. Container 460px -> 460/6.6 = 69.7 chars.
//   Closing CTA subhead, 16px: 460/7.04 = 65.3 chars.
//   Footer line, 12px:         0.44*12 = 5.28 px/char. Container 340px -> 340/5.28 = 64.4 chars.
export const PROSE_WIDTH_HERO = "max-w-[460px]";
export const PROSE_WIDTH_VALUE_INTRO = "max-w-[480px]";
export const PROSE_WIDTH_QUOTE = "max-w-[460px]";
export const PROSE_WIDTH_CTA = "max-w-[460px]";
export const PROSE_WIDTH_FOOTER = "max-w-[340px]";
