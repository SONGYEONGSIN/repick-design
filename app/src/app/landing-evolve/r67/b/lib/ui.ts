// Shared class fragments so the focus treatment and the three-weight discipline stay identical
// everywhere they're used instead of drifting file to file.

/** Accent focus-visible ring for every interactive element — never color-only (also moves with
 * the browser's own focus outline order), always visible against the white/zinc-50 canvas. */
export const focusRing =
  "outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600 focus-visible:ring-offset-2 focus-visible:ring-offset-white";

export const eyebrow = "uppercase tracking-[0.28em] text-[11px] font-semibold";
export const caption = "uppercase tracking-[0.16em] text-[10px] font-semibold";
export const statTracking = "tracking-[0.12em] tabular-nums";
