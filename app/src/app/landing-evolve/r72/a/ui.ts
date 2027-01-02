// Shared className fragments. Every focusable-element string here carries its own
// focus-visible outline and never an `outline-none` anywhere in the same string.

export const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FB7185]";

export const BTN_PRIMARY =
  `inline-flex items-center justify-center gap-2 rounded-full bg-[#E11D48] px-7 py-3.5 text-base font-bold text-white transition-colors hover:bg-[#BE123C] ${FOCUS}`;

export const BTN_GHOST =
  `inline-flex items-center justify-center gap-2 rounded-full border border-zinc-700 bg-transparent px-5 py-2.5 text-sm font-bold text-zinc-100 transition-colors hover:border-zinc-500 ${FOCUS}`;

export const BTN_TOGGLE_ON =
  `rounded-full bg-[#E11D48] px-4 py-2 text-xs font-bold tracking-[0.04em] text-white ${FOCUS}`;

export const BTN_TOGGLE_OFF =
  `rounded-full border border-zinc-700 bg-transparent px-4 py-2 text-xs font-bold tracking-[0.04em] text-zinc-300 transition-colors hover:border-zinc-500 ${FOCUS}`;

export const CHIP =
  "inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-bold text-zinc-100";

// Separate constant (not CHIP + an override class) so the accent color never competes
// with CHIP's own text-zinc-100 utility for the same property.
export const CHIP_ACCENT =
  "inline-flex items-center gap-1.5 rounded-full border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-bold text-[#FB7185]";

export const EYEBROW = "text-xs font-bold uppercase tracking-[0.28em] text-[#FB7185]";

export const CAPTION = "text-xs font-bold uppercase tracking-[0.16em] text-zinc-400";

export const STAT_LABEL = "text-xs font-bold uppercase tracking-[0.12em] text-zinc-400";

export const CARD_SURFACE = "rounded-2xl border border-zinc-800 bg-[#131318]";

export const DISCLOSURE_BTN =
  `text-xs font-bold uppercase tracking-[0.1em] text-[#FB7185] underline decoration-dotted underline-offset-4 ${FOCUS} rounded-sm`;
