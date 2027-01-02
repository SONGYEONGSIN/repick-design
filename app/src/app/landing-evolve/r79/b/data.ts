// Fixed, deterministic listing catalog for the live keyword-search hero device.
// No randomness anywhere — scores are a pure function of (query, this array).

export interface Listing {
  id: string;
  name: string;
  brand: string;
  price: number;
  originalPrice: number;
  grade: string;
  condition: string;
  verified: boolean;
  /** Authored 0-100 overall ranking used only when the search box is empty. */
  baseScore: number;
  /** Searchable + displayable reasoning tags (lowercase, natural phrases). */
  tags: string[];
  icon: "shirt" | "umbrella" | "tag" | "footprints" | "camera" | "backpack" | "watch";
}

export const LISTINGS: Listing[] = [
  {
    id: "patagonia-retro-x",
    name: "Patagonia Retro-X Fleece",
    brand: "Patagonia",
    price: 68,
    originalPrice: 150,
    grade: "A−",
    condition: "Excellent",
    verified: true,
    baseScore: 88,
    tags: ["patagonia", "fleece", "vintage", "cropped fit", "thrifted staple", "light pilling on cuffs"],
    icon: "shirt",
  },
  {
    id: "carhartt-detroit",
    name: "Carhartt Detroit Jacket",
    brand: "Carhartt",
    price: 92,
    originalPrice: 180,
    grade: "B+",
    condition: "Good",
    verified: true,
    baseScore: 90,
    tags: ["carhartt", "waxed canvas", "waterproof shell", "blanket lined", "workwear", "small wax crack on sleeve"],
    icon: "umbrella",
  },
  {
    id: "levis-501-selvedge",
    name: "Levi's 501 Selvedge Jeans",
    brand: "Levi's",
    price: 54,
    originalPrice: 98,
    grade: "A",
    condition: "Like New",
    verified: false,
    baseScore: 81,
    tags: ["levi's", "raw denim", "selvedge", "straight leg", "unwashed indigo", "vintage 90s cut"],
    icon: "tag",
  },
  {
    id: "dr-martens-1460",
    name: "Dr. Martens 1460 Boots",
    brand: "Dr. Martens",
    price: 76,
    originalPrice: 150,
    grade: "B",
    condition: "Good",
    verified: true,
    baseScore: 85,
    tags: ["dr. martens", "leather", "waterproof sole seal", "lug sole", "scuffed toe box", "break-in creasing"],
    icon: "footprints",
  },
  {
    id: "canon-ae1",
    name: "Canon AE-1 Film Camera",
    brand: "Canon",
    price: 145,
    originalPrice: 320,
    grade: "A−",
    condition: "Excellent",
    verified: true,
    baseScore: 93,
    tags: ["canon", "vintage camera", "35mm film", "mechanical shutter", "manual focus", "light meter tested"],
    icon: "camera",
  },
  {
    id: "herschel-little-america",
    name: "Herschel Little America Pack",
    brand: "Herschel",
    price: 38,
    originalPrice: 90,
    grade: "B+",
    condition: "Good",
    verified: false,
    baseScore: 76,
    tags: ["herschel", "canvas backpack", "water-resistant coating", "vegan leather straps", "faded logo patch"],
    icon: "backpack",
  },
  {
    id: "seiko-5-automatic",
    name: "Seiko 5 Automatic Watch",
    brand: "Seiko",
    price: 110,
    originalPrice: 220,
    grade: "A",
    condition: "Like New",
    verified: true,
    baseScore: 91,
    tags: ["seiko", "automatic movement", "stainless steel", "sapphire-coated crystal", "light clasp wear"],
    icon: "watch",
  },
  {
    id: "north-face-nuptse",
    name: "The North Face Nuptse Vest",
    brand: "The North Face",
    price: 58,
    originalPrice: 130,
    grade: "B+",
    condition: "Good",
    verified: true,
    baseScore: 84,
    tags: ["north face", "down fill", "vintage 700-fill", "water-resistant nylon", "small pull on zipper"],
    icon: "shirt",
  },
];

export const EXAMPLE_TERMS = ["vintage", "waterproof", "leather", "denim"];

export interface RankedListing {
  listing: Listing;
  matchedWords: number;
  hitCount: number;
  percent: number;
  discountPercent: number;
  savings: number;
}

export interface ScoreResult {
  ranked: RankedListing[];
  total: number;
  isSearching: boolean;
  words: string[];
}

function normalizeQuery(query: string): string[] {
  return query
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function haystack(listing: Listing): string[] {
  return [listing.name, listing.brand, ...listing.tags].map((s) => s.toLowerCase());
}

export function discountPercentOf(listing: Listing): number {
  return Math.round((1 - listing.price / listing.originalPrice) * 100);
}

/**
 * Pure, deterministic relevance scoring: substring/word match against each listing's
 * fixed tag list. No fuzzy matching, no libraries, no randomness — safe to recompute
 * on every render.
 */
export function scoreListings(query: string, listings: Listing[] = LISTINGS): ScoreResult {
  const words = normalizeQuery(query);
  const isSearching = words.length > 0;

  const scored: RankedListing[] = [];
  for (const listing of listings) {
    const text = haystack(listing);
    let matchedWords = 0;
    let hitCount = 0;
    for (const w of words) {
      const hits = text.filter((t) => t.includes(w)).length;
      if (hits > 0) {
        matchedWords += 1;
        hitCount += hits;
      }
    }
    const qualifies = isSearching ? matchedWords > 0 : true;
    if (!qualifies) continue;
    const percent = isSearching ? Math.round((matchedWords / words.length) * 100) : listing.baseScore;
    scored.push({
      listing,
      matchedWords,
      hitCount,
      percent,
      discountPercent: discountPercentOf(listing),
      savings: listing.originalPrice - listing.price,
    });
  }

  const ranked = scored.sort((a, b) => {
    if (isSearching) {
      if (b.matchedWords !== a.matchedWords) return b.matchedWords - a.matchedWords;
      if (b.hitCount !== a.hitCount) return b.hitCount - a.hitCount;
    } else if (b.listing.baseScore !== a.listing.baseScore) {
      return b.listing.baseScore - a.listing.baseScore;
    }
    if (b.discountPercent !== a.discountPercent) return b.discountPercent - a.discountPercent;
    return a.listing.name.localeCompare(b.listing.name);
  });

  return { ranked, total: listings.length, isSearching, words };
}

/** The catalog's overall top pick when no search is active — the permanent fallback. */
export const DEFAULT_TOP = scoreListings("").ranked[0];

/** Which of a listing's tags actually contain one of the current query words. */
export function getMatchedTags(listing: Listing, words: string[]): string[] {
  if (words.length === 0) return [];
  return listing.tags.filter((tag) => words.some((w) => tag.toLowerCase().includes(w)));
}
