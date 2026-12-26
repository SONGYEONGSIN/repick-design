// Fixed, deterministic fixtures for the r68/a candidate ("Query Ledger"). The only interactive
// state the whole route holds is a free-text search string (plus a couple of quick-tag toggles
// that just edit that same string, and a local sort key inside the product grid that re-orders
// the one scored array rather than owning a second dataset). Every number on the page — the
// ledger strip, the receipt rows in the hero, the full cards, the three value panels and the
// closing line — is a pure function of that string over this fixed pool. No clock, no RNG, no
// network call.

export type Grade = "A" | "A-" | "B+" | "B";

export interface Listing {
  id: string;
  name: string;
  brand: string;
  category: string;
  size: string;
  price: number;
  retailPrice: number;
  /** Prior score (0-99) the pool would show with an empty search — never shown bare, always run
   *  through `scoreListings` alongside whatever the query currently matches. */
  baseline: number;
  grade: Grade;
  verified: boolean;
  note: string;
  /** Lowercase, searchable facets. Doubles as the "AI-match-reasoning" chip set rendered on every
   *  card — the chips a query token lights up ARE the reasoning, not a separate decorative list. */
  tags: string[];
  image: string;
  imageAlt: string;
}

export const LISTINGS: Listing[] = [
  {
    id: "jordan1-chicago",
    name: "Air Jordan 1 Retro High",
    brand: "Nike",
    category: "Sneakers",
    size: "US 10",
    price: 310,
    retailPrice: 580,
    baseline: 52,
    grade: "A-",
    verified: true,
    note: "Box included, no yellowing on the midsole. Right shoe has a faint crease across the toe box.",
    tags: ["jordan", "jordan 1", "nike", "high top", "leather", "red", "white", "size 10", "deadstock", "og box", "basketball", "verified"],
    image: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a",
    imageAlt: "Red and white high-top basketball sneaker on a plain background",
  },
  {
    id: "af1-white",
    name: "Air Force 1 '07",
    brand: "Nike",
    category: "Sneakers",
    size: "US 9",
    price: 64,
    retailPrice: 110,
    baseline: 47,
    grade: "B+",
    verified: true,
    note: "Lightly worn outsole, no sole separation. Laces replaced with the original spare pair.",
    tags: ["nike", "air force 1", "white", "low top", "leather", "size 9", "clean", "verified"],
    image: "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519",
    imageAlt: "White low-top leather sneaker on a pedestal",
  },
  {
    id: "nb550-green",
    name: "New Balance 550",
    brand: "New Balance",
    category: "Sneakers",
    size: "US 11",
    price: 92,
    retailPrice: 150,
    baseline: 50,
    grade: "A",
    verified: false,
    note: "Deadstock, still in the original box with tags attached. Seller has two prior sales.",
    tags: ["new balance", "550", "suede", "green", "white", "low top", "size 11", "deadstock", "limited"],
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff",
    imageAlt: "White and green low-top suede sneaker",
  },
  {
    id: "yeezy-zebra",
    name: "Yeezy Boost 350 V2",
    brand: "Adidas",
    category: "Sneakers",
    size: "US 10.5",
    price: 150,
    retailPrice: 230,
    baseline: 55,
    grade: "A-",
    verified: true,
    note: "Og box and receipt included. Boost midsole shows no yellowing under light.",
    tags: ["adidas", "yeezy", "350", "zebra", "primeknit", "size 10.5", "deadstock", "og box", "receipt", "verified"],
    image: "https://images.unsplash.com/photo-1460353581641-37baddab0fa2",
    imageAlt: "Black and white striped knit sneaker on a shelf",
  },
  {
    id: "carhartt-detroit",
    name: "Carhartt WIP Detroit Jacket",
    brand: "Carhartt",
    category: "Outerwear",
    size: "Size M",
    price: 78,
    retailPrice: 168,
    baseline: 44,
    grade: "B",
    verified: false,
    note: "Corduroy collar shows light pilling. No rips anywhere in the canvas shell.",
    tags: ["carhartt", "jacket", "canvas", "duck", "brown", "size medium", "streetwear", "workwear"],
    image: "https://images.unsplash.com/photo-1551028719-00167b16eac5",
    imageAlt: "Brown canvas work jacket laid flat",
  },
  {
    id: "patagonia-vest",
    name: "Patagonia Retro-X Fleece Vest",
    brand: "Patagonia",
    category: "Outerwear",
    size: "Size L",
    price: 65,
    retailPrice: 139,
    baseline: 46,
    grade: "B+",
    verified: true,
    note: "Zipper pull replaced by the seller. Pile fleece shows no matting.",
    tags: ["patagonia", "fleece", "vest", "retro x", "tan", "size large", "outerwear", "verified"],
    image: "https://images.unsplash.com/photo-1544966503-7cc5ac882d5f",
    imageAlt: "Tan fleece vest on a hanger",
  },
  {
    id: "essentials-hoodie",
    name: "Essentials Pullover Hoodie",
    brand: "Fear of God",
    category: "Streetwear",
    size: "Size L",
    price: 46,
    retailPrice: 90,
    baseline: 42,
    grade: "B",
    verified: false,
    note: "One small pull on the left cuff. Graphic print fully intact, no cracking.",
    tags: ["essentials", "fog", "hoodie", "charcoal", "size large", "streetwear", "cotton"],
    image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2",
    imageAlt: "Charcoal pullover hoodie laid flat",
  },
  {
    id: "arcteryx-beta",
    name: "Arc'teryx Beta AR Jacket",
    brand: "Arc'teryx",
    category: "Outerwear",
    size: "Size M",
    price: 310,
    retailPrice: 575,
    baseline: 49,
    grade: "A-",
    verified: true,
    note: "Gore-Tex shell shows no delamination at the seams. Pit zips move smoothly.",
    tags: ["arcteryx", "jacket", "shell", "gore-tex", "black", "size medium", "outerwear", "waterproof", "verified"],
    image: "https://images.unsplash.com/photo-1551698618-1dfe5d97d256",
    imageAlt: "Black technical shell jacket on a hanger",
  },
];

// --- Query mechanics ----------------------------------------------------------------------------

/** Pool opens already mid-search, not at an empty/zero state — an empty query would make every
 *  listing's "matched" state render identically (nothing lit up), which is the exact defect the
 *  brief calls out. This default also happens to separate the pool into a clear top tier. */
export const DEFAULT_QUERY = "jordan 1 deadstock size 10";

export const QUALIFIED_THRESHOLD = 70;
export const POINTS_PER_TOKEN = 9;
export const SCORE_FLOOR = 20;
export const SCORE_CEILING = 99;

export const QUICK_TAGS = ["deadstock", "verified", "size 10", "streetwear"] as const;

/** Lowercases, strips punctuation, splits on whitespace, drops anything shorter than two
 *  characters (kills stray single digits/letters), and de-duplicates. This is the entire parser —
 *  no stemming, no synonym table, so the score is always traceable back to literal substrings. */
export function tokenize(input: string): string[] {
  const words = input
    .toLowerCase()
    .replace(/[^a-z0-9$.\s]/g, " ")
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2);
  return Array.from(new Set(words));
}

function haystack(l: Listing): string {
  return [l.name, l.brand, l.category, l.size, ...l.tags].join(" ").toLowerCase();
}

/** A token "hits" a listing when the listing's combined name/brand/category/size/tag text
 *  contains it as a substring — real string matching against real fields, not a canned lookup
 *  table keyed by query. */
function tokenHits(l: Listing, token: string): boolean {
  return haystack(l).includes(token);
}

export interface ScoredListing extends Listing {
  score: number;
  matchedTokens: string[];
  matchedTags: string[];
  discount: number;
}

export function discountPercent(price: number, retail: number): number {
  return Math.round((1 - price / retail) * 100);
}

/**
 * The one scoring function the whole route calls. `baseline` is the pool's resting prior for that
 * listing; every token the query shares with the listing's searchable text adds a fixed 9 points,
 * clamped to [20, 99]. Swap any token for any other and the number moves by exactly as many hits
 * as changed — there is no second code path and no table of canned outcomes to fall back to.
 */
export function scoreListings(query: string): ScoredListing[] {
  const tokens = tokenize(query);
  return LISTINGS.map((l) => {
    const matchedTokens = tokens.filter((t) => tokenHits(l, t));
    const score = Math.min(
      SCORE_CEILING,
      Math.max(SCORE_FLOOR, l.baseline + matchedTokens.length * POINTS_PER_TOKEN),
    );
    const matchedTags = l.tags.filter((tag) => matchedTokens.some((t) => tag.includes(t)));
    return {
      ...l,
      score,
      matchedTokens,
      matchedTags,
      discount: discountPercent(l.price, l.retailPrice),
    };
  });
}

export type SortKey = "match" | "discount" | "price";

export function sortScored(list: ScoredListing[], key: SortKey): ScoredListing[] {
  const copy = [...list];
  if (key === "match") return copy.sort((a, b) => b.score - a.score);
  if (key === "discount") return copy.sort((a, b) => b.discount - a.discount);
  return copy.sort((a, b) => a.price - b.price);
}

/** Adds or removes a whole-phrase quick tag from the query string, case-insensitively, instead of
 *  just appending blindly — so clicking the same chip twice is a true toggle. */
export function toggleQueryTag(query: string, tag: string): string {
  const lower = query.toLowerCase();
  const tagLower = tag.toLowerCase();
  if (lower.includes(tagLower)) {
    const pattern = new RegExp(tagLower.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi");
    return query.replace(pattern, "").replace(/\s+/g, " ").trim();
  }
  return `${query.trim()} ${tag}`.trim();
}

export interface PoolStats {
  total: number;
  qualifiedCount: number;
  avgMatch: number;
  avgDiscountQualified: number;
  verifiedShareQualified: number;
}

/** Every aggregate the Value section and the closing line read — derived once from the scored
 *  array so none of it can drift from what the cards themselves show. */
export function computeStats(scored: ScoredListing[]): PoolStats {
  const total = scored.length;
  const qualified = scored.filter((l) => l.score >= QUALIFIED_THRESHOLD);
  const avgMatch = Math.round(scored.reduce((sum, l) => sum + l.score, 0) / Math.max(1, total));
  const avgDiscountQualified =
    qualified.length > 0
      ? Math.round(qualified.reduce((sum, l) => sum + l.discount, 0) / qualified.length)
      : 0;
  const verifiedShareQualified =
    qualified.length > 0
      ? Math.round((qualified.filter((l) => l.verified).length / qualified.length) * 100)
      : 0;
  return {
    total,
    qualifiedCount: qualified.length,
    avgMatch,
    avgDiscountQualified,
    verifiedShareQualified,
  };
}

export function formatPrice(n: number): string {
  return `$${Math.round(n).toLocaleString("en-US")}`;
}
