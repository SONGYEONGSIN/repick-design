// Floorline seller roster. Trust scores and deal counts are hand-picked, fixed values — no
// Math.random, no Date.now, no bare `new Date()`. Order here is intentionally NOT trust-sorted
// (alphabetical-ish, mixed) so the leaderboard's live sort is a real effect of the threshold,
// not an artifact of the seed order.

export type Seller = {
  id: string;
  name: string;
  trust: number;
  deals: number;
  category: string;
};

export const SELLERS: Seller[] = [
  { id: "okafor", name: "Desmond Okafor", trust: 54, deals: 97, category: "Lighting" },
  { id: "petrov", name: "Alina Petrov", trust: 63, deals: 142, category: "Audio" },
  { id: "voss", name: "Harlan Voss", trust: 97, deals: 412, category: "Lenses" },
  { id: "rourke", name: "Nadia Rourke", trust: 29, deals: 31, category: "Lenses" },
  { id: "deshmukh", name: "Priya Deshmukh", trust: 91, deals: 298, category: "Bodies" },
  { id: "tanaka", name: "Yuki Tanaka", trust: 47, deals: 68, category: "Lighting" },
  { id: "vance", name: "Soren Vance", trust: 86, deals: 231, category: "Bodies" },
  { id: "linde", name: "Castor Linde", trust: 38, deals: 52, category: "Audio" },
  { id: "caron", name: "Mireille Caron", trust: 78, deals: 185, category: "Lenses" },
  { id: "renner", name: "Tobias Renner", trust: 71, deals: 164, category: "Bodies" },
];

export const DEFAULT_THRESHOLD = 70;
export const MIN_THRESHOLD = 0;
export const MAX_THRESHOLD = 100;

export function qualifyingCount(threshold: number): number {
  return SELLERS.filter((s) => s.trust >= threshold).length;
}

export function sortedByTrustDesc(sellers: Seller[]): Seller[] {
  return [...sellers].sort((a, b) => b.trust - a.trust);
}
