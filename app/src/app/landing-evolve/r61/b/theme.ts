// Shared colour tokens for this candidate (r61/b — "Verification Ratchet").
//
// Contrast math (WCAG relative-luminance formula), recorded again in the gap report:
//   accent  #4F46E5 on bg #0B0B0F        -> 3.12:1  (large text / UI / fills only)
//   white   #FFFFFF on accent #4F46E5    -> 6.29:1  (small text ON a filled chip)
//   ink     #0B0B0F on accent #4F46E5    -> 3.12:1  (large text / non-text ON a filled chip only)
//   tint    #A5B4FC on bg #0B0B0F        -> 9.86:1  (small text / icons / focus rings)
//   ghost   #71717A on bg #0B0B0F        -> 4.07:1  (ghost numbers, aria-hidden or not)
//   muted   #A1A1AA on bg #0B0B0F        -> 7.66:1  (floor for "unearned" badge text)
export const COLOR = {
  bg: "#0B0B0F",
  surface: "#13131A",
  surfaceAlt: "#17171F",
  border: "#23232B",
  borderStrong: "#2E2E38",
  ink: "#0B0B0F",
  fg: "#F5F5F7",
  fgSoft: "#D4D4D8", // zinc-300
  muted: "#A1A1AA", // zinc-400 — hard floor for text on dark surfaces
  ghost: "#71717A", // zinc-500 — ghost-number colour, 4.07:1 on bg
  accent: "#4F46E5", // indigo-600-ish base accent — fills / borders / large text only
  accentTint: "#A5B4FC", // bright indigo tint — small text / icons / focus rings
} as const;
