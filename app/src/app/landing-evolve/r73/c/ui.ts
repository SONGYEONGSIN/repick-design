// Shared className fragments for the r73/c candidate, so a given role (button, chip, eyebrow...)
// only has one definition to keep consistent across sections.
//
// The two accent hexes below are recorded here as the canonical reference (math in
// candidates/c.md) but are NOT interpolated into the Tailwind classes further down — Tailwind v4
// finds arbitrary-value classes by scanning source text for the literal pattern, so a
// template-interpolated `text-[${ACCENT_BRIGHT}]` would never match anything and the utility
// would silently fail to generate. Every class string below spells the same two hexes out
// literally on purpose; these two constants exist so a reviewer (or this file) has one place
// that states what they must match, not a runtime source the classes read from.
export const ACCENT = "#026DA8"; // fill: buttons, chip fills, bar fills, borders, >=24px headline text
export const ACCENT_BRIGHT = "#38BDF8"; // small text, icons, focus rings, on-bg accent copy

export const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#38BDF8]";

export const BTN_PRIMARY =
  `inline-flex items-center justify-center gap-2 rounded-full bg-[#026DA8] px-7 py-3.5 text-base font-semibold text-white transition-colors hover:bg-[#02567F] ${FOCUS}`;

export const BTN_GHOST =
  `inline-flex items-center justify-center gap-2 rounded-full border border-zinc-700 bg-transparent px-5 py-2.5 text-sm font-semibold text-zinc-100 transition-colors hover:border-zinc-500 ${FOCUS}`;

export const CHIP =
  "inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-100";

export const CHIP_ACCENT =
  "inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-[#38BDF8]";

export const EYEBROW = "text-[11px] font-semibold uppercase tracking-[0.28em] text-[#38BDF8]";

export const CARD_SURFACE = "rounded-2xl border border-zinc-800 bg-[#111116]";

// inline-flex + min-h-6 give the link-styled button a real >=24px tap target without padding
// pushing its underlined text out of line with the rest of the card copy.
export const DISCLOSURE_BTN =
  `inline-flex min-h-6 items-center rounded-sm text-xs font-semibold uppercase tracking-[0.1em] text-[#38BDF8] underline decoration-dotted underline-offset-4 ${FOCUS}`;

// Body-paragraph measure. 31rem = 496px at the 16px root Tailwind ships by default, which lands
// chars-per-line at ~70.4 using the 0.44em/glyph constant — see candidates/c.md for the full
// division. Never `ch`: Pretendard's digit-0 advance is wider than its true average glyph.
export const PROSE = "max-w-[31rem] text-base font-normal leading-[1.6] text-zinc-400";

export const H2 =
  "text-3xl text-zinc-50 sm:text-4xl";
export const H2_STYLE = {
  fontFamily: "var(--font-display-grotesk)",
  fontWeight: 800,
  letterSpacing: "-0.02em",
} as const;
