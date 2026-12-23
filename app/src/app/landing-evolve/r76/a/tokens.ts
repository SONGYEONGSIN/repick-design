// Palette for this route only — violet, one hue family off the catalog default (#6E56CF) with
// its own measured numbers. See the candidate note for the full contrast table; the short version:
// the base accent is reserved for fills/borders/large text (3.70:1 on bg, below body-text AA), the
// tint carries every small label and focus ring (8.83:1 on bg).

export const COLOR = {
  bg: "#0B0B0F",
  card: "#16161C",
  raised: "#1C1C24",
  fg: "#FFFFFF",
  muted: "#A1A1AA", // 7.66:1 on bg
  mutedStrong: "#D4D4D8", // 13.29:1 on bg
  accent: "#6F4FE8", // 3.70:1 on bg — fills, borders, bars, large text only
  accentTint: "#B0A4F2", // 8.83:1 on bg — small text, icons, focus rings
} as const;

export const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B0A4F2]";
