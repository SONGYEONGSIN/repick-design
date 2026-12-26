// Shared focus-visible treatment for every interactive element on this route.
//
// Plain `outline` utilities only, color + width set explicitly on the same class string and never
// preceded by a bare `outline-none` elsewhere on the element — that combination is how Tailwind v4
// `ring-2` + `ring-offset-*` silently renders a fully transparent ring (oklab(0 0 0 / 0)), and how a
// later `focus-visible:outline` class gets cancelled by an earlier `outline-none`. Verified visually
// by tabbing through every step-rail state (completed / active / upcoming / error), not just step 1.
export const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400";

// For controls with no room for an offset ring without colliding with a neighbor (table header sort
// buttons, tab/segment items, step-rail rows, chart point handles packed close together).
export const FOCUS_RING_INSET =
  "focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-rose-400";
