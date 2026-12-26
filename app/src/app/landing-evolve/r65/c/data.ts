// data.ts — fixed, deterministic data for the "Common Ground" overlap candidate. No Math.random,
// no Date.now, no new Date anywhere: the listing pool, the tag taxonomy, and both default
// selections are literals, so the page renders identically on server and client and on every
// reload. Only the visitor's chip clicks change what gets computed from them.

export type Facet = "category" | "condition" | "price" | "brand";

export type Tag = {
  id: string;
  label: string;
  facet: Facet;
};

// Fixed pool of selectable tags, the only source either chip group draws from. Grouped by facet
// so `matchGroup` below can apply the right boolean logic: OR between tags *within* the same
// facet (e.g. picking both "Footwear" and "Bags" widens the category net), AND *across* facets
// that have at least one tag picked (e.g. picking a category AND a price band narrows to both at
// once) — the same logic a real faceted-search filter bar uses.
export const TAGS: Tag[] = [
  { id: "cat-footwear", label: "Footwear", facet: "category" },
  { id: "cat-outerwear", label: "Outerwear", facet: "category" },
  { id: "cat-bags", label: "Bags", facet: "category" },
  { id: "cat-accessories", label: "Accessories", facet: "category" },
  { id: "cat-electronics", label: "Electronics", facet: "category" },
  { id: "cond-a", label: "Grade A", facet: "condition" },
  { id: "cond-b", label: "Grade B+", facet: "condition" },
  { id: "price-low", label: "Under $100", facet: "price" },
  { id: "price-mid", label: "$100–250", facet: "price" },
  { id: "price-high", label: "$250+", facet: "price" },
  { id: "brand-kestrel", label: "Kestrel", facet: "brand" },
  { id: "brand-hf", label: "Harrow & Finch", facet: "brand" },
  { id: "brand-verlane", label: "Verlane", facet: "brand" },
  { id: "brand-moreland", label: "Moreland", facet: "brand" },
];

export const MAX_TAGS_PER_GROUP = 5;

export type Listing = {
  id: string;
  name: string;
  brandTagId: string;
  categoryTagId: string;
  conditionTagId: string;
  priceTagId: string;
  conditionLabel: string;
  photoId: string;
  priceOriginal: number;
  priceNow: number;
  matchPct: number;
  verified: boolean;
};

export const LISTINGS: Listing[] = [
  {
    id: "trail-runner",
    name: "Trail Runner Mid",
    brandTagId: "brand-kestrel",
    categoryTagId: "cat-footwear",
    conditionTagId: "cond-a",
    priceTagId: "price-low",
    conditionLabel: "Grade A — worn twice, box included",
    photoId: "1495121605193-b116b5b09a56",
    priceOriginal: 165,
    priceNow: 92,
    matchPct: 94,
    verified: true,
  },
  {
    id: "wool-coat",
    name: "Wool Field Coat",
    brandTagId: "brand-hf",
    categoryTagId: "cat-outerwear",
    conditionTagId: "cond-a",
    priceTagId: "price-mid",
    conditionLabel: "Grade A — light shelf wear",
    photoId: "1524805444758-089113d48a6d",
    priceOriginal: 365,
    priceNow: 214,
    matchPct: 88,
    verified: true,
  },
  {
    id: "canvas-rucksack",
    name: "Canvas Rucksack",
    brandTagId: "brand-moreland",
    categoryTagId: "cat-bags",
    conditionTagId: "cond-b",
    priceTagId: "price-low",
    conditionLabel: "Grade B+ — minor corner scuffing",
    photoId: "1542291026-7eec264c27ff",
    priceOriginal: 160,
    priceNow: 98,
    matchPct: 81,
    verified: true,
  },
  {
    id: "acetate-sunglasses",
    name: "Round Acetate Sunglasses",
    brandTagId: "brand-verlane",
    categoryTagId: "cat-accessories",
    conditionTagId: "cond-a",
    priceTagId: "price-low",
    conditionLabel: "Grade A — like new, original case",
    photoId: "1523381210434-271e8be1f52b",
    priceOriginal: 175,
    priceNow: 79,
    matchPct: 91,
    verified: true,
  },
  {
    id: "rangefinder-camera",
    name: "Rangefinder Camera Body",
    brandTagId: "brand-kestrel",
    categoryTagId: "cat-electronics",
    conditionTagId: "cond-a",
    priceTagId: "price-high",
    conditionLabel: "Grade A — meter tested, light brassing",
    photoId: "1543076447-215ad9ba6923",
    priceOriginal: 820,
    priceNow: 612,
    matchPct: 96,
    verified: true,
  },
  {
    id: "shell-parka",
    name: "Shell Field Parka",
    brandTagId: "brand-moreland",
    categoryTagId: "cat-outerwear",
    conditionTagId: "cond-b",
    priceTagId: "price-mid",
    conditionLabel: "Grade B+ — re-waxed, zipper pull replaced",
    photoId: "1591047139829-d91aecb6caea",
    priceOriginal: 310,
    priceNow: 188,
    matchPct: 84,
    verified: false,
  },
  {
    id: "weekend-duffel",
    name: "Weekend Duffel",
    brandTagId: "brand-hf",
    categoryTagId: "cat-bags",
    conditionTagId: "cond-a",
    priceTagId: "price-mid",
    conditionLabel: "Grade A — strap reinforced, no stains",
    photoId: "1548036328-c9fa89d128fa",
    priceOriginal: 220,
    priceNow: 141,
    matchPct: 87,
    verified: true,
  },
  {
    id: "analog-wristwatch",
    name: "Analog Wristwatch",
    brandTagId: "brand-verlane",
    categoryTagId: "cat-accessories",
    conditionTagId: "cond-a",
    priceTagId: "price-high",
    conditionLabel: "Grade A — serviced, original band",
    photoId: "1523275335684-37898b6baf30",
    priceOriginal: 540,
    priceNow: 398,
    matchPct: 90,
    verified: true,
  },
  {
    id: "court-sneaker",
    name: "Low-Top Court Sneaker",
    brandTagId: "brand-kestrel",
    categoryTagId: "cat-footwear",
    conditionTagId: "cond-b",
    priceTagId: "price-low",
    conditionLabel: "Grade B+ — sole shows light wear",
    photoId: "1551028719-00167b16eac5",
    priceOriginal: 140,
    priceNow: 86,
    matchPct: 79,
    verified: true,
  },
  {
    id: "compact-speaker",
    name: "Compact Bluetooth Speaker",
    brandTagId: "brand-verlane",
    categoryTagId: "cat-electronics",
    conditionTagId: "cond-a",
    priceTagId: "price-mid",
    conditionLabel: "Grade A — battery tested at 92% capacity",
    photoId: "1552664730-d307ca884978",
    priceOriginal: 180,
    priceNow: 121,
    matchPct: 85,
    verified: false,
  },
];

export function tagsOf(listing: Listing): string[] {
  return [listing.categoryTagId, listing.conditionTagId, listing.priceTagId, listing.brandTagId];
}

function facetOf(tagId: string): Facet | undefined {
  return TAGS.find((t) => t.id === tagId)?.facet;
}

/**
 * A listing matches a chip selection when, for every facet that has at least one tag picked, the
 * listing's own tag for that facet is among the picked ones (AND across active facets, OR within
 * a facet) — ordinary faceted-filter semantics. An empty selection matches nothing: a group with
 * no tags picked yet has no filter to apply, so its circle is honestly empty rather than quietly
 * meaning "everything."
 */
export function matchGroup(selectedTagIds: string[], listings: Listing[] = LISTINGS): Listing[] {
  if (selectedTagIds.length === 0) return [];

  const byFacet = new Map<Facet, Set<string>>();
  for (const id of selectedTagIds) {
    const facet = facetOf(id);
    if (!facet) continue;
    if (!byFacet.has(facet)) byFacet.set(facet, new Set());
    byFacet.get(facet)!.add(id);
  }

  return listings.filter((listing) => {
    for (const [facet, ids] of byFacet) {
      const listingTagForFacet =
        facet === "category"
          ? listing.categoryTagId
          : facet === "condition"
            ? listing.conditionTagId
            : facet === "price"
              ? listing.priceTagId
              : listing.brandTagId;
      if (!ids.has(listingTagForFacet)) return false;
    }
    return true;
  });
}

export type VennResult = {
  setA: Listing[];
  setB: Listing[];
  overlap: Listing[];
  uniqueA: Listing[];
  uniqueB: Listing[];
};

export function computeVenn(selectedA: string[], selectedB: string[]): VennResult {
  const setA = matchGroup(selectedA);
  const setB = matchGroup(selectedB);
  const idsB = new Set(setB.map((l) => l.id));
  const idsA = new Set(setA.map((l) => l.id));
  const overlap = setA.filter((l) => idsB.has(l.id));
  const uniqueA = setA.filter((l) => !idsB.has(l.id));
  const uniqueB = setB.filter((l) => !idsA.has(l.id));
  return { setA, setB, overlap, uniqueA, uniqueB };
}

// Default state: "Your filters" leans cheap footwear + accessories; "A friend's saved search"
// leans Grade-A footwear + electronics. They deliberately share the Footwear facet so the
// diagram opens on a real, non-zero three-region split rather than an empty "go click something"
// state — Trail Runner Mid is Footwear, Grade A, and under $100, so it lands in all three of
// {your filters}, {friend's search}, and therefore the overlap, on first paint.
export const DEFAULT_SELECTED_A = ["cat-footwear", "cat-accessories", "price-low"];
export const DEFAULT_SELECTED_B = ["cat-footwear", "cat-electronics", "cond-a"];

export function formatUSD(value: number): string {
  return `$${Math.round(value).toLocaleString("en-US")}`;
}

export function discountPct(listing: Listing): number {
  return Math.round((1 - listing.priceNow / listing.priceOriginal) * 100);
}

export function listingLabel(tagId: string): string {
  return TAGS.find((t) => t.id === tagId)?.label ?? tagId;
}

// ---------------------------------------------------------------------------------------------
// Social proof

export const STATS: { label: string; value: string }[] = [
  { label: "Saved searches compared last month", value: "6,200+" },
  { label: "Median overlap found per pair", value: "3 listings" },
  { label: "Fixed tags in the shared taxonomy", value: String(TAGS.length) },
  { label: "Alert sent after a new overlap", value: "< 5 min" },
];

export const TESTIMONIALS: { name: string; role: string; quote: string; initials: string }[] = [
  {
    name: "Dana Okafor",
    role: "Compared filters with a roommate",
    quote:
      "We both thought we wanted different things until the overlap circle showed the same rucksack sitting in both of our searches.",
    initials: "DO",
  },
  {
    name: "Leo Marsh",
    role: "Bought from a shared-search match",
    quote:
      "My brother's saved search and my filters only crossed on one item. That's exactly the one I ended up buying — turns out that was the signal.",
    initials: "LM",
  },
  {
    name: "Suri Patel",
    role: "Sold a watch found through overlap",
    quote:
      "Seeing the unique-to-them circle told me what to list next. It's a much better read on demand than a generic 'trending' tag.",
    initials: "SP",
  },
];
