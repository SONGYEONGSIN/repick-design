// Shared class fragments for the True Frame redo (r71/a).
//
// FOCUS-RING DISCIPLINE — read this before adding a new interactive style.
// r70/a's version of this page failed the real-Tab-press focus check on 12 of 12
// interactive elements. The 1-fix only chased the ring itself; it missed that three
// other constants each bolted a blanket `transition-colors` onto elements that also
// carried the ring, and Tailwind v4's `transition-colors` expands to a property list
// that includes `outline-color` — so the ring faded in instead of snapping, and a
// real keypress sampled the page mid-fade and recorded "no change."
//
// The rule applied everywhere below: outline-color is NEVER a transitioned property.
// Any hover color transition on a ring-bearing element spells out the exact property
// list it needs (color, background-color, border-color — pick the subset that
// element actually animates) and leaves outline-color off that list, full stop.
//
// RING itself also avoids the *other* documented dead idiom: it never calls
// `outline-none`. That utility sets `--tw-outline-style: none` as a plain
// (non-pseudo) declaration, and because custom-property values resolve by their own
// cascade — not by the specificity of whichever utility later reads them — a later
// `focus-visible:outline-2` rule that reads `var(--tw-outline-style)` would still
// resolve to "none" no matter how focused the element is. RING instead leaves
// `--tw-outline-style` at its default ("solid", set once in Tailwind's base layer)
// and does all of its hiding/showing through `outline-color` — transparent at rest,
// the tint on focus-visible — a property nothing here ever sets to "none."
export const RING =
  "outline outline-2 outline-offset-2 outline-transparent focus-visible:outline-[#FDA4AF]";

// Color tokens. Rose accent, computed against this page's near-black background
// (#0B0B0F) and against both candidate "ink" colors the brief asks for — see
// vault/20-generations/.../candidates/a.md for the full contrast table.
export const ACCENT = "#E11D48"; // fills, borders, bars, large text (>=24px / >=19px bold)
export const ACCENT_TINT = "#FDA4AF"; // focus rings, small text, icons — the brighter tint

// Three font weights, full stop: 400 / 600 / 800. No font-medium, no font-bold.
export const WEIGHT_BODY = "font-normal";
export const WEIGHT_EMPHASIS = "font-semibold";
export const WEIGHT_DISPLAY = "font-extrabold";

// Tracking scale from the design principles: eyebrow 0.28em / caption 0.16em / stat 0.12em.
export const EYEBROW =
  "text-[0.72rem] font-semibold uppercase tracking-[0.28em] text-[#FDA4AF]";
export const CAPTION =
  "text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-zinc-400";
export const STAT_TRACK = "tabular-nums tracking-[0.12em]";

// Small top-right folio number — the brief's verified alternative to a giant ghost
// numeral. Sized and weighted to recede (14px, 600 weight, loose tracking) rather
// than compete with the heading it sits beside; zinc-400 clears 7.66:1 against the
// page background, well past the 4.5:1 body floor even though it's decorative.
export const FOLIO =
  "font-mono text-sm font-semibold tracking-[0.2em] text-zinc-400";

// Body copy column. See the line-length math in the candidate note — 16px body
// text, 488px measure, ~69 characters/line.
export const PROSE_MEASURE = "max-w-[488px]";

// --- Interactive element constants. Every one of these is audited in
// `## Focus-ring audit` in the candidate note: each carries RING, and where it also
// needs a hover transition, that transition's property list excludes outline-color. ---

// Top nav link.
export const TOP_NAV_LINK =
  `${RING} rounded-sm px-1 py-0.5 text-sm ${WEIGHT_BODY} text-zinc-400 transition-[color] duration-150 hover:text-white`;

// Primary (filled) call to action.
//
// ACCENT is kept as a plain string above for arithmetic/contrast math and for
// inline `style={{ color: ACCENT }}` use, but Tailwind's class scanner reads
// source text statically — it can't resolve `bg-[${ACCENT}]` through a
// template literal, so every Tailwind-side use of the accent spells the hex
// out literally instead of interpolating the constant.
export const PRIMARY_BUTTON =
  `${RING} inline-flex items-center justify-center gap-2 rounded-full bg-[#E11D48] px-6 py-3 text-sm ${WEIGHT_EMPHASIS} text-white transition-[background-color] duration-150 hover:bg-[#c81840]`;

// Secondary (outlined) call to action.
export const GHOST_BUTTON =
  `${RING} inline-flex items-center justify-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm ${WEIGHT_EMPHASIS} text-white transition-[border-color] duration-150 hover:border-white/35`;

// Filter / segmented-control pill (category tabs on the product grid).
export const FILTER_PILL =
  `${RING} rounded-full border px-4 py-2 text-xs ${WEIGHT_EMPHASIS} transition-[color,background-color,border-color] duration-150`;
export const FILTER_PILL_ACTIVE = "border-[#E11D48] bg-[#E11D48] text-white";
export const FILTER_PILL_IDLE =
  "border-white/12 bg-transparent text-zinc-400 hover:border-white/25 hover:text-white";

// Binary inspection toggle (the Value section's switch).
export const TOGGLE_TRACK =
  `${RING} relative inline-flex h-8 w-[3.25rem] shrink-0 items-center rounded-full border border-white/15 transition-[background-color] duration-150`;

// Footer / inline text link.
export const INLINE_LINK =
  `${RING} rounded-sm underline decoration-white/25 underline-offset-4 transition-[color] duration-150 hover:text-white hover:decoration-white/60`;

// Form input (email capture).
export const TEXT_INPUT =
  `${RING} w-full rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder:text-zinc-400 transition-[border-color,background-color] duration-150 focus-visible:bg-white/[0.07]`;

// The hero drag handle itself — scale changes on hover/active use transform, which
// is never part of the outline-color problem, so it is free to use a normal
// transition there; its color-adjacent hover state (border brightening) still goes
// through the explicit, outline-color-free list.
export const DRAG_HANDLE =
  `${RING} flex h-12 w-12 items-center justify-center rounded-full border-2 border-white bg-[#0B0B0F] text-white shadow-[0_8px_24px_rgba(0,0,0,0.45)] transition-[border-color,transform] duration-150 hover:scale-105 active:scale-95`;

// Social links / small icon buttons in the footer.
export const ICON_BUTTON =
  `${RING} flex h-10 w-10 items-center justify-center rounded-full border border-white/12 text-zinc-400 transition-[color,border-color] duration-150 hover:border-white/30 hover:text-white`;
