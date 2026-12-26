// Shared style tokens for the Pathlight funnel console (dash-evolve r72, candidate a).
//
// THEME: real product dark (n8n / Coinbase grade) — zinc-950 canvas, zinc-900 cards, hairline
// borders at white/10, no glow / scanline / grain.
//
// ACCENT: single amber, split by what sits on it —
//   amber-400 #fbbf24 on zinc-950 (#09090b)  → ~13.5:1. Carries text: active nav, focus rings,
//     links, the headline percentage.
//   zinc-950 text on an amber-400 fill (buttons, active pills) → same ~13.5:1 pairing, just
//     inverted — always comfortably clear of the 4.5:1 text floor.
//   amber-300 (#fcd34d) text on an amber-400/10 tinted dark surface → ~11:1 — used only for
//     badges/banners sitting on an already-dark card, never on a light surface.
//
// FOCUS: a plain, direct `focus-visible:outline-*`. Tailwind v4 can resolve `ring-2` +
// `ring-offset-*` to a fully transparent paint, and a bare `outline-none` ahead of a later
// `focus-visible:outline` cancels it via the `--tw-outline-style` custom property — so every
// token below avoids both idioms: no unconditional `outline-none`, no ring/ring-offset pair.
export const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400";

export const TRANSITION = "transition-colors duration-150 motion-reduce:transition-none";

export const TEXT_PRIMARY = "text-zinc-50";
export const TEXT_SECONDARY = "text-zinc-300";
/** Dark-surface auxiliary floor — never step below zinc-400 on this theme. */
export const TEXT_AUX = "text-zinc-400";

export const NUM = "tabular-nums [font-feature-settings:'tnum']";

export const CARD = "rounded-xl border border-white/10 bg-zinc-900";

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
