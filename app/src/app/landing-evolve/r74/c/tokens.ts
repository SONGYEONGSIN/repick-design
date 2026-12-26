// Color + type tokens for candidate c. Every hex below is the real sRGB Tailwind v4 renders for
// that oklch() swatch (checked by converting oklch -> linear sRGB -> sRGB by hand), not the older
// v3 hex people remember for the same class name, so the contrast numbers in candidates/c.md
// match what actually paints in the browser.

/** rose-700. Fill/border/large-text accent. 6.06:1 against white — picked deliberately over
 *  rose-500 (3.76:1) and rose-600 (4.51:1, the exact borderline shade the brief calls out), both
 *  of which sit under or right at the 4.5:1 floor a small accent text node needs. */
export const ACCENT = "#c70036";
/** rose-100. Non-text tint: pill/badge idle backgrounds only, always paired with INK text on top
 *  (14.75:1) — never used as a text color itself, since it is far too light to read as text. */
export const ACCENT_SOFT = "#ffe4e6";
/** zinc-900. Primary ink. 17.73:1 on white. */
export const INK = "#18181b";
/** zinc-500. Reserved for small caption/eyebrow-scale muted text, always on a white or zinc-50
 *  surface in this file (4.83:1 / 4.62:1) — never used on a tinted zinc-100+ surface. */
export const MUTED_CAPTION = "text-zinc-500";
/** zinc-600. Body-paragraph muted text everywhere, and any muted label on a tinted (zinc-100+)
 *  surface — safe on every surface this page uses (≥7:1 even on the darkest card bg here), so it
 *  never has to be re-checked per surface the way zinc-500 does. */
export const MUTED_BODY = "text-zinc-600";

/** Deliberately never paired with `outline-none` anywhere in this candidate: that pairing is the
 *  exact silent-failure idiom the brief warns about (a later focus-visible rule getting cancelled
 *  by an earlier outline-none in the generated stylesheet). Every focusable element here relies
 *  solely on this explicit focus-visible outline instead. */
export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c70036]";

/** Body container width solved from the brief's own constant: 70 chars * 0.44em * 16px =
 *  492.8px -> 31rem (496px), yielding 496 / (0.44*16) = 70.45 chars/line. Never `ch` — Pretendard's
 *  digit advance is wider than the 0.44em mixed-glyph average, so `ch` overshoots this target. */
export const PROSE = "max-w-[31rem]";

export const EYEBROW = "text-[11px] font-semibold uppercase tracking-[0.28em]";
export const CAPTION = "text-[11px] font-semibold uppercase tracking-[0.16em]";
export const STAT_LABEL = "text-[11px] font-semibold uppercase tracking-[0.12em]";
