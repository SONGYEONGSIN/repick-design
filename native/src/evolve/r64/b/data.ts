// native/src/evolve/r64/b/data.ts
// Deterministic dummy data for the Send Balance to Another User screen.
// No Math.random, no Date.now(), no argument-less `new Date()`.

export type SwatchKey = "swatch1" | "swatch2" | "swatch3";

export type Recipient = {
  id: string;
  name: string;
  handle: string;
  initial: string;
  swatch: SwatchKey;
};

// Sender's current in-app wallet balance, in KRW (fixed literal, no live fetch).
export const CURRENT_BALANCE = 182500;

// Short list of recent contacts to pick a recipient from. Fixed literal data,
// not a live/async search result set.
export const RECENT_RECIPIENTS: Recipient[] = [
  { id: "r-1", name: "Jamie Lennox", handle: "@jamie.lennox", initial: "J", swatch: "swatch1" },
  { id: "r-2", name: "Priya Nandakumar", handle: "@priya.n", initial: "P", swatch: "swatch2" },
  { id: "r-3", name: "Oliver Bennett", handle: "@oliver.b", initial: "O", swatch: "swatch3" },
  { id: "r-4", name: "Sana Okafor", handle: "@sana.okafor", initial: "S", swatch: "swatch1" },
  { id: "r-5", name: "Marcus Webb", handle: "@marcus.webb", initial: "M", swatch: "swatch2" },
];
