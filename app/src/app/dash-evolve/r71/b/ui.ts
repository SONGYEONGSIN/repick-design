// Shared style tokens for the Pathlight funnel dashboard. Kept in one file so the amber accent,
// focus treatment and tap-target size stay identical across every component on this route.
//
// Focus ring: both `outline-none` and the ring utilities are scoped to the SAME `focus-visible:`
// variant (never a bare `outline-none`), so there is no unconditional rule for a later, more
// specific `focus-visible:outline-*` to lose to in the generated stylesheet. The ring color is set
// explicitly (`ring-amber-400`) because Tailwind v4 paints `ring-2`/`ring-offset-*` fully
// transparent without an explicit ring color class.
export const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950";

export const FOCUS_RING_CARD =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900";

export const TAP_44 = "h-11";
