// native/src/evolve/r74/c/data.ts
//
// Fixed dummy data for "Merge Saved Search Alerts" — seven standing saved
// searches a repick buyer has set up, two of which (the first pair below)
// genuinely overlap: both carry the "leather jacket" keyword, and the
// vintage search's $200 ceiling sits entirely inside the any-brand search's
// $250 ceiling. That shared keyword + nested price range is the concrete,
// pointable-at reason a merge gets suggested for that pair — everything
// else here is deterministic, fixed data, no Math.random/Date.now.

export type SavedSearchAlert = {
  id: string;
  name: string;
  // lowercase tokens used for overlap detection between any selected set
  keywords: string[];
  conditionLabel: string;
  maxPrice: number; // USD ceiling
  resultsCount: number;
  criteriaSummary: string; // what's shown under the name in the row
};

export const SAVED_SEARCH_ALERTS: SavedSearchAlert[] = [
  {
    id: "leather-vintage",
    name: "Vintage leather jackets",
    keywords: ["leather jacket", "vintage"],
    conditionLabel: "Any condition",
    maxPrice: 200,
    resultsCount: 34,
    criteriaSummary: "Leather jacket · Vintage · Under $200",
  },
  {
    id: "leather-any-brand",
    name: "Leather jackets, any brand",
    keywords: ["leather jacket", "any brand"],
    conditionLabel: "Any condition",
    maxPrice: 250,
    resultsCount: 61,
    criteriaSummary: "Leather jacket · Any brand · Under $250",
  },
  {
    id: "sneakers-nike-10",
    name: "Nike sneakers, size 10",
    keywords: ["sneakers", "nike", "size 10"],
    conditionLabel: "Like new",
    maxPrice: 120,
    resultsCount: 15,
    criteriaSummary: "Sneakers · Nike · Size 10 · Under $120",
  },
  {
    id: "desk-chair-midcentury",
    name: "Mid-century desk chairs",
    keywords: ["desk chair", "mid-century"],
    conditionLabel: "Good or better",
    maxPrice: 150,
    resultsCount: 19,
    criteriaSummary: "Desk chair · Mid-century · Under $150",
  },
  {
    id: "stroller-lightweight",
    name: "Lightweight strollers",
    keywords: ["stroller", "lightweight"],
    conditionLabel: "Any condition",
    maxPrice: 180,
    resultsCount: 27,
    criteriaSummary: "Stroller · Lightweight · Under $180",
  },
  {
    id: "vinyl-jazz",
    name: "Jazz vinyl records",
    keywords: ["vinyl record", "jazz"],
    conditionLabel: "Any condition",
    maxPrice: 40,
    resultsCount: 52,
    criteriaSummary: "Vinyl record · Jazz · Under $40",
  },
  {
    id: "denim-jacket-m",
    name: "Denim jackets, size M",
    keywords: ["denim jacket", "size m"],
    conditionLabel: "Good or better",
    maxPrice: 90,
    resultsCount: 38,
    criteriaSummary: "Denim jacket · Size M · Under $90",
  },
];

// The one pair the screen calls out as a concrete suggestion. Kept as fixed
// ids (not re-derived at runtime) so the banner copy always matches exactly
// these two rows.
export const SUGGESTED_PAIR_IDS: readonly [string, string] = [
  "leather-vintage",
  "leather-any-brand",
];

// Regular -s pluralization isn't enough here: "search" and "match" both end
// in a sound that needs "-es" ("searches", "matches"), not a bare "-s", so
// this checks for that ending rather than always appending "s".
function pluralizeNoun(noun: string): string {
  return /(?:ch|sh|s|x|z)$/i.test(noun) ? `${noun}es` : `${noun}s`;
}

export function plural(count: number, noun: string): string {
  return `${count} ${count === 1 ? noun : pluralizeNoun(noun)}`;
}

export function formatPrice(amount: number): string {
  return `$${amount}`;
}

// Keywords present in every item of the given set. With fewer than two
// items there is nothing to share yet.
export function sharedKeywordsAcross(items: SavedSearchAlert[]): string[] {
  if (items.length < 2) return [];
  const [first, ...rest] = items;
  return first.keywords.filter((keyword) => rest.every((other) => other.keywords.includes(keyword)));
}

// The widest (most inclusive) price ceiling among a selected set — merging
// overlapping searches should keep the broadest range, never narrow it.
export function widestCeiling(items: SavedSearchAlert[]): number {
  return items.reduce((max, item) => Math.max(max, item.maxPrice), 0);
}

// A deterministic, conservative estimate for the merged search's match
// count: the largest of the individual counts (since the searches overlap,
// summing would double-count), expressed as a floor rather than a precise
// total.
export function estimatedMergedCount(items: SavedSearchAlert[]): number {
  return items.reduce((max, item) => Math.max(max, item.resultsCount), 0);
}

export function buildMergedAlert(items: SavedSearchAlert[]): SavedSearchAlert {
  const keywordSet = new Set<string>();
  items.forEach((item) => item.keywords.forEach((keyword) => keywordSet.add(keyword)));
  const conditionLabels = new Set(items.map((item) => item.conditionLabel));
  const conditionLabel = conditionLabels.size === 1 ? items[0].conditionLabel : "Any condition";
  const maxPrice = widestCeiling(items);
  const keywords = Array.from(keywordSet);
  const resultsCount = estimatedMergedCount(items);
  const name = items.map((item) => item.name).join(" + ");
  const criteriaSummary = `${keywords.join(", ")} · ${conditionLabel} · Under ${formatPrice(maxPrice)}`;
  return {
    id: `merged-${items.map((item) => item.id).join("-")}`,
    name,
    keywords,
    conditionLabel,
    maxPrice,
    resultsCount,
    criteriaSummary,
  };
}
