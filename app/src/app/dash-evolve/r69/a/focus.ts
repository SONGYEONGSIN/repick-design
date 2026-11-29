// Shared focus-visible treatment for every interactive element on this route.
//
// Plain `outline` utilities only (never `ring-*`/`ring-offset-*`, which this catalog's Tailwind v4
// setup has twice rendered fully transparent via `oklab(0 0 0 / 0)` on some surfaces) and never
// paired with `outline-none` anywhere on the same element, so nothing can cancel the ring later via
// `--tw-outline-style: none`.
export const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";

// For a control with no room for an offset ring without colliding with a neighbor (table header
// sort buttons, tab strip items, feed row pin buttons packed close together).
export const FOCUS_RING_INSET =
  "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600";
