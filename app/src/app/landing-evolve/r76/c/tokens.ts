// Shared color + type constants for candidate c ("Tierline"). Hex values below are the literal
// sRGB this candidate renders — each one was hand-computed (relative luminance -> WCAG contrast
// ratio) against the page's actual background, not borrowed from a swatch chart. See
// vault/20-generations/2026-12-23-auto-landing-r76/candidates/c.md for the arithmetic.

/** The page background everywhere on this route. */
export const BG = "#0B0B0F";

/** Rose base — used only for filled chip/button backgrounds, borders, bar/ladder fills, and large
 *  text (>=24px, or >=19px bold). Against BG: 3.70:1 (clears the 3:1 large-text/non-text floor
 *  with real margin, not a hair above it). White text set on top of a fill in this color reaches
 *  5.31:1 (clears 4.5:1 body AA). Dark ink set on top of this same fill only reaches 3.70:1, so
 *  dark ink on this fill is reserved for large/bold text, matching the brief's rule. */
export const ROSE = "#D11850";

/** Rose bright — a lifted tint of the same hue, for anything small: icons, focus rings, inline
 *  stat numerals sitting directly on BG. Against BG: 6.22:1, comfortably past the 4.5:1 floor
 *  (not the kind of 4.53-vs-4.5 margin the brief flags as unsafe). Never used as a large fill —
 *  it reads as a highlight color, not a surface. */
export const ROSE_BRIGHT = "#FF4D83";

export const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D83]";

// Body-copy measure, solved from the brief's own constant instead of `ch` (Pretendard's mixed
// glyph width runs ~0.44em per character on average, not the 1ch browsers assume). 70 characters
// at 16px: 70 * 0.44 * 16 = 492.8px. At 14px: 70 * 0.44 * 14 = 431.2px.
export const PROSE_16 = "max-w-[493px]";
export const PROSE_14 = "max-w-[431px]";

export const EYEBROW = "text-[12px] font-semibold uppercase tracking-[0.28em]";
export const CAPTION = "text-[12px] font-semibold uppercase tracking-[0.16em]";
export const STAT_LABEL = "text-[12px] font-semibold uppercase tracking-[0.12em]";

/** Heading tracking the brief calls for even without a display face — applied by hand since
 *  Tailwind's `tracking-tight` resolves to -0.025em, not the -0.02em the brief specifies. */
export const HEADING_TRACKING = "tracking-[-0.02em]";
