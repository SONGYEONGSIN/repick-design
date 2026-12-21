// Palette for this route only. Violet accent, chosen hue distinct from the catalog
// default (#6E56CF) but same family. Contrast math for every pairing used below is
// recorded in the candidate note, not repeated here.

export const COLOR = {
  bg: "#0B0B0F",
  card: "#16161C",
  raised: "#1C1C24",
  fg: "#FFFFFF",
  muted: "#A1A1AA", // zinc-400 — dark-mode floor
  mutedStrong: "#D4D4D8", // zinc-300, used only on the darker `raised` surface
  accent: "#8B5CF6", // violet-500 — large fills, borders, bars
  accentTint: "#A78BFA", // violet-400 — small text/icons/focus rings
  ink: "#000000", // dark ink — the only safe text color ON TOP OF an accent fill at this hue
} as const;

export const FOCUS_RING = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A78BFA]";
