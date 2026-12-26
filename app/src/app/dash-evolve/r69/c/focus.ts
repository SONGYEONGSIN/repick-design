// Shared focus-visible treatment for every interactive element on this route.
//
// Plain `outline` utilities only (never `ring-*`/`ring-offset-*`, which this catalog has found
// render fully transparent on some Tailwind v4 surfaces) and never paired with `outline-none`
// anywhere, so there is nothing that can cancel it via `--tw-outline-style: none`. Emerald-600 is
// used here as a non-text UI indicator (WCAG 1.4.11, 3:1 floor) against the white canvas, which it
// clears (~3.8:1) — distinct from emerald text, which this route keeps at emerald-700 or darker.
export const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600";

// For a control with no room for an offset ring without colliding with a neighbor (table header
// buttons, tab strip items, calendar chips packed close together).
export const FOCUS_RING_INSET =
  "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-600";
