// Fixed, deterministic fixtures for the r67/a candidate — a dual-handle budget-range slider over
// a real (small, hand-authored) secondhand-furniture pool. Nothing here reads the clock or a
// random source: every "live" number on the page is a pure function of the two slider handles,
// recomputed from this array on every render. No network call, no backend, no schedule — the brief
// forbids claiming otherwise, and this file is the entire dataset the page can ever show.

export type Grade = "A" | "A-" | "B+" | "B";

export const GRADE_RANK: Record<Grade, number> = { A: 4, "A-": 3, "B+": 2, B: 1 };

export interface Listing {
  id: string;
  name: string;
  brand: string;
  category: string;
  price: number;
  retailPrice: number;
  match: number; // 0-100, AI match score
  grade: Grade;
  verified: boolean;
  blurb: string;
  matchReasons: string[];
  image: string;
  imageAlt: string;
}

// Thirteen pieces across repick's furniture vertical, priced from $150 to $2,400 so a budget band
// dragged anywhere in that span always has something real to show — including an empty edge case
// at the very bottom and top of the range.
export const LISTINGS: Listing[] = [
  {
    id: "cb2-lubi",
    name: "Lubi task chair",
    brand: "CB2",
    category: "Office",
    price: 150,
    retailPrice: 279,
    match: 68,
    grade: "B",
    verified: false,
    blurb: "Mesh back shows some stretch. Caster wheels replaced by the seller last year.",
    matchReasons: [
      "Only task chair under $200 in your saved search",
      "Seller discloses wear in the listing photos, not just the copy",
    ],
    image: "https://images.unsplash.com/photo-1505843513577-22bb7d21e455",
    imageAlt: "Grey mesh task chair at a plain desk",
  },
  {
    id: "blu-dot-shelf",
    name: "Shelving system, walnut",
    brand: "Blu Dot",
    category: "Storage",
    price: 260,
    retailPrice: 450,
    match: 79,
    grade: "B",
    verified: true,
    blurb: "Five-tier unit, modest scuffing on the base shelf where it met the floor.",
    matchReasons: [
      "Matches your filter for open shelving under 60″ wide",
      "Seller verified with two prior sales on repick",
    ],
    image: "https://images.unsplash.com/photo-1594620302200-9a762244a156",
    imageAlt: "Walnut shelving unit against a white wall",
  },
  {
    id: "cb2-peekaboo",
    name: "Peekaboo coffee table",
    brand: "CB2",
    category: "Living room",
    price: 310,
    retailPrice: 599,
    match: 88,
    grade: "A",
    verified: true,
    blurb: "Acrylic base, glass top. No chips on either edge under close inspection.",
    matchReasons: [
      "Matches your acrylic/glass material filter",
      "Grade A condition — top 9% of this category's listings",
      "Seller verified, same-week shipping on their last four sales",
    ],
    image: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c",
    imageAlt: "Clear acrylic coffee table with glass top in a living room",
  },
  {
    id: "we-console",
    name: "Console table, oak veneer",
    brand: "West Elm",
    category: "Entryway",
    price: 340,
    retailPrice: 620,
    match: 75,
    grade: "B",
    verified: true,
    blurb: "One drawer sticks slightly in humid weather. Cosmetically clean.",
    matchReasons: ["Closest width match for your entryway measurement"],
    image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7",
    imageAlt: "Narrow oak console table against a wall",
  },
  {
    id: "floyd-bed",
    name: "Bed frame, platform",
    brand: "Floyd",
    category: "Bedroom",
    price: 420,
    retailPrice: 795,
    match: 84,
    grade: "B+",
    verified: false,
    blurb: "Queen size, legs show light scratching. Frame has no wobble on inspection.",
    matchReasons: [
      "Matches your queen-size platform filter",
      "Below your stated ceiling by a wide enough margin to add rails",
    ],
    image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85",
    imageAlt: "Low platform bed frame in a bedroom",
  },
  {
    id: "hm-ottoman",
    name: "Soft Pad ottoman",
    brand: "Herman Miller",
    category: "Living room",
    price: 480,
    retailPrice: 899,
    match: 86,
    grade: "A-",
    verified: true,
    blurb: "Leather shows a faint crease at the front edge, otherwise unmarked.",
    matchReasons: [
      "Matches your leather-upholstery requirement",
      "Pairs with the lounge chair you viewed earlier this week",
    ],
    image: "https://images.unsplash.com/photo-1550254478-ead40cc54513",
    imageAlt: "Black leather ottoman with chrome legs",
  },
  {
    id: "muuto-credenza",
    name: "Credenza, ash",
    brand: "Muuto",
    category: "Storage",
    price: 540,
    retailPrice: 999,
    match: 87,
    grade: "A-",
    verified: false,
    blurb: "Sliding doors run smoothly. Interior shelving included, no veneer lift.",
    matchReasons: [
      "Matches your sliding-door storage filter",
      "Interior dimensions fit the media equipment you listed",
    ],
    image: "https://images.unsplash.com/photo-1519947486511-46149fa0a254",
    imageAlt: "Light ash wood credenza with sliding doors",
  },
  {
    id: "hm-aeron",
    name: "Aeron chair, size B",
    brand: "Herman Miller",
    category: "Office",
    price: 620,
    retailPrice: 1395,
    match: 95,
    grade: "A-",
    verified: true,
    blurb: "PostureFit intact, mesh unfrayed. Arms adjust through full range.",
    matchReasons: [
      "Matches your size-B frame requirement exactly",
      "PostureFit SL confirmed present and functional",
      "Seller verified with a repick condition inspection on file",
    ],
    image: "https://images.unsplash.com/photo-1589884629530-d1b0deb7e26c",
    imageAlt: "Black Herman Miller Aeron office chair",
  },
  {
    id: "knoll-tulip",
    name: "Saarinen dining table, 47″",
    brand: "Knoll",
    category: "Dining",
    price: 890,
    retailPrice: 1600,
    match: 93,
    grade: "A",
    verified: true,
    blurb: "Marble top, laminate base. No hairline cracks along the pedestal seam.",
    matchReasons: [
      "Matches your round-table, 4-top seating filter",
      "Marble top confirmed, not the laminate substitute",
    ],
    image: "https://images.unsplash.com/photo-1617098900591-3f90928e8c54",
    imageAlt: "Round marble-top dining table with a pedestal base",
  },
  {
    id: "article-sven",
    name: "Sven sofa, 3-seat",
    brand: "Article",
    category: "Living room",
    price: 980,
    retailPrice: 1699,
    match: 92,
    grade: "A-",
    verified: true,
    blurb: "Cognac leather, one cushion re-stuffed by the seller. Frame is original.",
    matchReasons: [
      "Matches your tan-leather, track-arm filter",
      "Within your delivery radius — local pickup available",
    ],
    image: "https://images.unsplash.com/photo-1540574163026-643ea20ade25",
    imageAlt: "Tan leather sofa with tufted seat cushions",
  },
  {
    id: "we-andes",
    name: "Andes sectional, 4-piece",
    brand: "West Elm",
    category: "Living room",
    price: 1450,
    retailPrice: 2999,
    match: 90,
    grade: "B+",
    verified: true,
    blurb: "Performance fabric, one arm panel lightly sun-faded near a window.",
    matchReasons: [
      "Matches your sectional-with-chaise configuration",
      "Performance fabric you flagged as pet-friendly",
    ],
    image: "https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e",
    imageAlt: "Grey fabric sectional sofa with a chaise",
  },
  {
    id: "rb-walnut",
    name: "Dining table, walnut, 84″",
    brand: "Room & Board",
    category: "Dining",
    price: 1600,
    retailPrice: 2800,
    match: 81,
    grade: "B",
    verified: true,
    blurb: "Extends to 108″ with the included leaf. Surface resealed by the seller in 2024.",
    matchReasons: ["Matches your seats-8-with-leaf requirement"],
    image: "https://images.unsplash.com/photo-1617104551722-3b2d51366400",
    imageAlt: "Long walnut dining table set for eight",
  },
  {
    id: "dwr-eames",
    name: "Lounge chair & ottoman",
    brand: "Eames (DWR)",
    category: "Living room",
    price: 2400,
    retailPrice: 6895,
    match: 97,
    grade: "A",
    verified: true,
    blurb: "Rosewood veneer, black leather. Shell has no delamination at the seams.",
    matchReasons: [
      "Matches your rosewood-veneer, black-leather filter exactly",
      "Grade A — verified authentic by serial number",
      "Seller verified, highest-rated in this category on repick",
    ],
    image: "https://images.unsplash.com/photo-1567016432779-094069958ea5",
    imageAlt: "Mid-century lounge chair and ottoman in black leather and dark wood",
  },
];

export const LISTING_MAP: Record<string, Listing> = Object.fromEntries(
  LISTINGS.map((l) => [l.id, l]),
);

// --- Slider domain -----------------------------------------------------------------------------

export const RANGE_MIN = 150;
export const RANGE_MAX = 2500;
export const RANGE_STEP = 10;
export const DEFAULT_RANGE: [number, number] = [420, 1150];
export const BUCKET_COUNT = 6;

export function formatPrice(n: number): string {
  return `$${Math.round(n).toLocaleString("en-US")}`;
}

export function discountPercent(l: Listing): number {
  return Math.round((1 - l.price / l.retailPrice) * 100);
}

/** Listings whose price falls inside [min, max], inclusive — the one filter every readout shares. */
export function listingsInRange(min: number, max: number): Listing[] {
  return LISTINGS.filter((l) => l.price >= min && l.price <= max);
}

export type SortKey = "match" | "discount" | "price";

export function sortListings(list: Listing[], key: SortKey): Listing[] {
  const copy = [...list];
  if (key === "match") return copy.sort((a, b) => b.match - a.match);
  if (key === "discount") return copy.sort((a, b) => discountPercent(b) - discountPercent(a));
  return copy.sort((a, b) => a.price - b.price);
}

export interface Bucket {
  lower: number;
  upper: number;
  count: number;
  label: string;
}

/**
 * Splits the current [min, max] band into BUCKET_COUNT equal-width sub-ranges and counts how many
 * of the already-filtered listings land in each one. This is the histogram's entire data source —
 * a secondary readout of the same band the slider controls, never a device in its own right.
 */
export function buildBuckets(min: number, max: number, inRange: Listing[]): Bucket[] {
  const span = Math.max(max - min, RANGE_STEP);
  const width = span / BUCKET_COUNT;
  return Array.from({ length: BUCKET_COUNT }, (_, i) => {
    const lower = min + i * width;
    const upper = i === BUCKET_COUNT - 1 ? max : min + (i + 1) * width;
    const count = inRange.filter((l) => {
      if (i === BUCKET_COUNT - 1) return l.price >= lower && l.price <= upper;
      return l.price >= lower && l.price < upper;
    }).length;
    return { lower, upper, count, label: `${formatPrice(lower)}–${formatPrice(upper)}` };
  });
}

/** Midpoint of the current band — the one number threaded all the way to the closing CTA. */
export function midpoint(min: number, max: number): number {
  return Math.round((min + max) / 2);
}
