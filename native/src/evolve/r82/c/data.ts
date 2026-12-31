// native/src/evolve/r82/c/data.ts
//
// Fixed, deterministic mock data for BulkArchiveListingsScreen. No
// Math.random / Date.now / argument-less new Date() anywhere — every
// "time since" figure below is a pre-baked label and a pre-baked integer
// day-count, never computed from the current clock.

export type StaleCause = "unsold" | "markedElsewhere";

export type StaleListing = {
  id: string;
  title: string;
  /** Short placeholder tag drawn on the thumbnail swatch instead of a real photo. */
  categoryTag: string;
  swatchIndex: 1 | 2 | 3;
  priceUsd: number;
  cause: StaleCause;
  /** Fixed day count — never derived from today's date. */
  daysStale: number;
  /** Fixed human-readable status line, pre-baked, not computed. */
  statusLabel: string;
};

// Fourteen stale listings — enough that the list genuinely scrolls and the
// bottom action dock has real rows to hide behind if laid out wrong.
export const INITIAL_STALE_LISTINGS: readonly StaleListing[] = [
  {
    id: "stale-1",
    title: "Vintage Levi's 501 Trucker Jacket",
    categoryTag: "DEN",
    swatchIndex: 1,
    priceUsd: 148,
    cause: "unsold",
    daysStale: 134,
    statusLabel: "No views in 134 days",
  },
  {
    id: "stale-2",
    title: "Nike Air Force 1 '07 (US 10)",
    categoryTag: "SNK",
    swatchIndex: 2,
    priceUsd: 85,
    cause: "unsold",
    daysStale: 61,
    statusLabel: "Unsold for 61 days",
  },
  {
    id: "stale-3",
    title: "Le Creuset 5.5qt Dutch Oven",
    categoryTag: "POT",
    swatchIndex: 3,
    priceUsd: 180,
    cause: "markedElsewhere",
    daysStale: 12,
    statusLabel: "Marked sold on another app, 12 days ago",
  },
  {
    id: "stale-4",
    title: "Patagonia Better Sweater Vest",
    categoryTag: "VST",
    swatchIndex: 1,
    priceUsd: 62,
    cause: "unsold",
    daysStale: 212,
    statusLabel: "Unsold for 212 days",
  },
  {
    id: "stale-5",
    title: "Herschel Little America Backpack",
    categoryTag: "BAG",
    swatchIndex: 2,
    priceUsd: 54,
    cause: "unsold",
    daysStale: 98,
    statusLabel: "No views in 98 days",
  },
  {
    id: "stale-6",
    title: "Carhartt WIP Detroit Jacket",
    categoryTag: "CWP",
    swatchIndex: 3,
    priceUsd: 132,
    cause: "markedElsewhere",
    daysStale: 5,
    statusLabel: "Marked sold on another app, 5 days ago",
  },
  {
    id: "stale-7",
    title: "Canon AE-1 35mm Film Camera",
    categoryTag: "CAM",
    swatchIndex: 1,
    priceUsd: 165,
    cause: "unsold",
    daysStale: 312,
    statusLabel: "Unsold for 312 days",
  },
  {
    id: "stale-8",
    title: "Fjallraven Kanken Classic Backpack",
    categoryTag: "BAG",
    swatchIndex: 2,
    priceUsd: 48,
    cause: "unsold",
    daysStale: 77,
    statusLabel: "No views in 77 days",
  },
  {
    id: "stale-9",
    title: "Stanley Quencher 40oz Tumbler",
    categoryTag: "MUG",
    swatchIndex: 3,
    priceUsd: 28,
    cause: "markedElsewhere",
    daysStale: 21,
    statusLabel: "Marked sold on another app, 21 days ago",
  },
  {
    id: "stale-10",
    title: "Doc Martens 1460 Boots (US 9)",
    categoryTag: "BTS",
    swatchIndex: 1,
    priceUsd: 95,
    cause: "unsold",
    daysStale: 145,
    statusLabel: "Unsold for 145 days",
  },
  {
    id: "stale-11",
    title: "Yeti Rambler 30oz Tumbler Set",
    categoryTag: "MUG",
    swatchIndex: 2,
    priceUsd: 40,
    cause: "unsold",
    daysStale: 69,
    statusLabel: "No views in 69 days",
  },
  {
    id: "stale-12",
    title: "North Face Nuptse Puffer (M)",
    categoryTag: "PUF",
    swatchIndex: 3,
    priceUsd: 110,
    cause: "markedElsewhere",
    daysStale: 3,
    statusLabel: "Marked sold on another app, 3 days ago",
  },
  {
    id: "stale-13",
    title: "KitchenAid Stand Mixer (Refurb)",
    categoryTag: "MIX",
    swatchIndex: 1,
    priceUsd: 175,
    cause: "unsold",
    daysStale: 266,
    statusLabel: "Unsold for 266 days",
  },
  {
    id: "stale-14",
    title: "Lululemon Define Jacket (S)",
    categoryTag: "ATH",
    swatchIndex: 2,
    priceUsd: 72,
    cause: "unsold",
    daysStale: 90,
    statusLabel: "Unsold for 90 days",
  },
] as const;

// Internal display threshold only — not a gate on anything, just decides
// whether a listing's stale badge reads as the stronger "warning" tone or
// the plain neutral tone. Picked as a round ~3-month default in the
// absence of any threshold given by the brief (see candidates/c.md).
const LONG_STALE_DAYS = 90;

export function formatUsd(priceUsd: number): string {
  return `$${priceUsd.toLocaleString("en-US")}`;
}

export function pluralListings(count: number): string {
  return count === 1 ? "listing" : "listings";
}

export type StaleBadgeTone = "warning" | "neutral";

export function describeStaleCause(
  listing: Pick<StaleListing, "cause" | "daysStale">
): { label: string; tone: StaleBadgeTone } {
  if (listing.cause === "markedElsewhere") {
    return { label: "Sold elsewhere", tone: "neutral" };
  }
  return {
    label: listing.daysStale >= LONG_STALE_DAYS ? "Long unsold" : "Unsold",
    tone: listing.daysStale >= LONG_STALE_DAYS ? "warning" : "neutral",
  };
}
