// Shared visual tokens for this candidate. Keeping the computed accent tints in one
// place means every usage site is provably the same color — see candidates/b.md for
// the contrast-ratio math behind these two hex values.

/** rose-600 — fills, borders, chart/bar fills, ≥24px (or ≥19px bold) text. 4.47:1+ on bg. */
export const ACCENT = "#E11D48";
/** rose-700 — derived darker tint for small text, icons, focus rings. 5.98:1+ on bg. */
export const ACCENT_STRONG = "#BE123C";

/**
 * The only safe focus-visible idiom in this Tailwind v4 setup: bare `ring-*` paints
 * transparent, and `outline-none` cancels any later `focus-visible:outline-*`. This
 * string has neither — just a real outline — and must be applied to every interactive
 * element with no `outline-none` anywhere alongside it.
 */
export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BE123C]";
