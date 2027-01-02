// Shared visual tokens — single accent (blue), near-monochrome otherwise, real light canvas.
// Muted text is pinned to zinc-600 everywhere (not zinc-500) on purpose: this app mixes pure-white
// cards with tinted surfaces (segmented-control tracks, filter-chip rails), and zinc-500 fails AA
// (≈4.3:1) on the tinted ones. Using zinc-600 everywhere clears both floors without per-surface
// bookkeeping — see "Brief gaps" in the candidate note for why this was decided, not specified.

export const FOCUS_RING =
  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600";

export const CARD = "rounded-xl border border-zinc-200 bg-white shadow-sm";
export const MUTED = "text-zinc-600";
export const MOTION = "transition motion-reduce:transition-none duration-200";

export const AVATAR_STYLES = [
  "bg-blue-50 text-blue-700",
  "bg-blue-100 text-blue-800",
  "bg-zinc-100 text-zinc-700",
  "bg-zinc-900 text-white",
  "bg-blue-600 text-white",
] as const;

// Deterministic string hash (no Math.random, no Date) used only to pick a stable avatar tint and
// stable icon rotation — never used for data values, only cosmetic variety.
export function hashStr(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) % 1000000007;
  }
  return Math.abs(h);
}

export function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
