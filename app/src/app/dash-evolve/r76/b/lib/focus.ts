// Shared focus-visible treatment. Deliberately never pairs with `outline-none`
// (Tailwind v4 can let a same-specificity `outline-none` cancel a later
// `focus-visible:outline` via the shared --tw-outline-style variable), and
// never relies on `ring-*`/`ring-offset-*` (observed to paint transparent in
// some v4 configurations). A real `outline` with explicit color is the only
// focus treatment used anywhere on this route.
export const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400";
