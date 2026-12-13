// Fixed, deterministic fixtures for the r68/c candidate — repick's bike-resale pool. Nothing here
// reads the clock or a random source: every "live" number on the page is a pure function of the
// one piece of state the route holds (which condition-floor tier is selected), recomputed from this
// fixed array on every render. No network call, no backend — this file is the entire dataset.

export type Category = "Road" | "Gravel" | "Mountain";
export type Grade = "A" | "A-" | "B+" | "B" | "B-" | "C";

export interface Listing {
  id: string;
  name: string;
  brand: string;
  category: Category;
  price: number;
  retailPrice: number;
  /** AI match score, 0-100. Independent of condition — a worn bike can still be a great match. */
  match: number;
  /** 0-100 inspection score. The ONE field the condition-floor control filters on. */
  conditionScore: number;
  verified: boolean;
  blurb: string;
  matchReasons: string[];
}

// Ten bikes across repick's cycling vertical, condition scores spread 24-97 and prices discounted
// more heavily the rougher the condition — so raising the floor doesn't just shrink the count, it
// visibly trades "cheaper" for "more verified, less discounted, closer to retail."
export const LISTINGS: Listing[] = [
  {
    id: "canyon-ultimate",
    name: "Ultimate CF SL 8",
    brand: "Canyon",
    category: "Road",
    price: 1710,
    retailPrice: 3800,
    match: 74,
    conditionScore: 24,
    verified: false,
    blurb:
      "Drivetrain shows chain stretch consistent with heavy mileage; frame alignment checks out straight.",
    matchReasons: [
      "Closest aero-road match under $2,000 in your saved search",
      "Seller discloses drivetrain wear in the listing, not just the photos",
    ],
  },
  {
    id: "trek-domane",
    name: "Domane SL 6",
    brand: "Trek",
    category: "Road",
    price: 2150,
    retailPrice: 4300,
    match: 81,
    conditionScore: 36,
    verified: true,
    blurb: "IsoSpeed decoupler intact, minor clear-coat scuffing on the top tube.",
    matchReasons: [
      "Matches your endurance-geometry filter",
      "Seller verified with two prior sales on repick",
    ],
  },
  {
    id: "specialized-allez",
    name: "Allez Sprint Comp",
    brand: "Specialized",
    category: "Road",
    price: 1350,
    retailPrice: 2600,
    match: 68,
    conditionScore: 44,
    verified: false,
    blurb: "Aluminum frame, one small paint chip near the bottom bracket, no dents.",
    matchReasons: ["Only sprint-aluminum frame under $1,500 in range"],
  },
  {
    id: "cannondale-topstone",
    name: "Topstone Carbon 4",
    brand: "Cannondale",
    category: "Gravel",
    price: 1930,
    retailPrice: 3500,
    match: 85,
    conditionScore: 52,
    verified: true,
    blurb: "Kingpin suspension travel confirmed smooth, tires have moderate tread wear.",
    matchReasons: [
      "Matches your gravel-endurance geometry filter",
      "Seller verified, same-week shipping on last three sales",
    ],
  },
  {
    id: "giant-trance",
    name: "Trance X 29",
    brand: "Giant",
    category: "Mountain",
    price: 2436,
    retailPrice: 4200,
    match: 77,
    conditionScore: 61,
    verified: true,
    blurb: "Rear shock serviced eight months ago, linkage bearings run without play.",
    matchReasons: ["Matches your 29er trail-travel filter"],
  },
  {
    id: "cervelo-caledonia",
    name: "Caledonia 5",
    brand: "Cervélo",
    category: "Road",
    price: 3120,
    retailPrice: 5200,
    match: 90,
    conditionScore: 68,
    verified: true,
    blurb: "Carbon layup inspected for delamination at the seatstays, none found.",
    matchReasons: [
      "Matches your all-road, 32c tire-clearance filter",
      "Grade B+ or better — top third of this category's listings",
    ],
  },
  {
    id: "yeti-sb130",
    name: "SB130 TURQ",
    brand: "Yeti",
    category: "Mountain",
    price: 4220,
    retailPrice: 6800,
    match: 83,
    conditionScore: 74,
    verified: false,
    blurb: "Switch Infinity link runs smoothly, cosmetic scratches on the down-tube guard.",
    matchReasons: ["Matches your 130mm-travel, 29er trail filter"],
  },
  {
    id: "santa-cruz-tallboy",
    name: "Tallboy CC",
    brand: "Santa Cruz",
    category: "Mountain",
    price: 4010,
    retailPrice: 5900,
    match: 88,
    conditionScore: 86,
    verified: true,
    blurb: "Lower-link bearings replaced preemptively, frame shows no stress marks.",
    matchReasons: [
      "Matches your lightweight-trail, carbon-wheel filter",
      "Seller verified with a repick condition inspection on file",
    ],
  },
  {
    id: "specialized-tarmac",
    name: "Tarmac SL7 Expert",
    brand: "Specialized",
    category: "Road",
    price: 5690,
    retailPrice: 7900,
    match: 95,
    conditionScore: 91,
    verified: true,
    blurb: "Under 400 recorded miles, original tires still show their molding nubs.",
    matchReasons: [
      "Matches your race-geometry, disc-brake filter exactly",
      "Grade A — top 9% of this category's listings",
      "Seller verified, highest-rated in this category on repick",
    ],
  },
  {
    id: "pinarello-dogma",
    name: "Dogma F",
    brand: "Pinarello",
    category: "Road",
    price: 8190,
    retailPrice: 10500,
    match: 97,
    conditionScore: 97,
    verified: true,
    blurb: "Showroom-pull condition, factory decals fully intact, no measurable drivetrain wear.",
    matchReasons: [
      "Matches your flagship race-frame filter exactly",
      "Grade A — verified authentic by frame serial number",
      "Seller verified, highest-rated in this category on repick",
    ],
  },
];

// --- Condition-floor control -----------------------------------------------------------------

export interface ConditionTier {
  label: string;
  threshold: number;
  caption: string;
}

export const CONDITION_TIERS: ConditionTier[] = [
  { label: "Any condition", threshold: 0, caption: "Every verified listing" },
  { label: "Light wear", threshold: 30, caption: "Cosmetic wear only, fully functional" },
  { label: "Showroom-adjacent", threshold: 60, caption: "Minimal use, no mechanical wear" },
  { label: "Like new", threshold: 85, caption: "Under 400 miles, original components" },
];

/** Deliberately NOT the lowest tier — see `candidates/c.md` for why the default must already
 * differ visibly from the "Any condition" / full-fleet baseline. */
export const DEFAULT_TIER_INDEX = 1;

export function listingsAtFloor(threshold: number): Listing[] {
  return LISTINGS.filter((l) => l.conditionScore >= threshold);
}

export function gradeFromScore(score: number): Grade {
  if (score >= 90) return "A";
  if (score >= 80) return "A-";
  if (score >= 65) return "B+";
  if (score >= 50) return "B";
  if (score >= 30) return "B-";
  return "C";
}

export function formatUsd(n: number): string {
  return `$${Math.round(n).toLocaleString("en-US")}`;
}

export function discountPercent(l: Listing): number {
  return Math.round((1 - l.price / l.retailPrice) * 100);
}

export type SortKey = "match" | "discount";

export function sortListings(list: Listing[], key: SortKey): Listing[] {
  const copy = [...list];
  if (key === "match") return copy.sort((a, b) => b.match - a.match);
  return copy.sort((a, b) => discountPercent(b) - discountPercent(a));
}

// --- The shared aggregate: the one function every proof surface on the page reads from --------

export interface Aggregate {
  count: number;
  avgMatch: number;
  avgSavings: number;
  verifiedPct: number;
  avgCondition: number;
}

const EMPTY_AGGREGATE: Aggregate = { count: 0, avgMatch: 0, avgSavings: 0, verifiedPct: 0, avgCondition: 0 };

/**
 * The single aggregation function behind both the radar polygons and the value-split sentences.
 * Called with the current floor's filtered list AND, once, with the full pool — never hand-written
 * twice, so the two readouts can never silently drift apart.
 */
export function aggregate(list: Listing[]): Aggregate {
  if (list.length === 0) return EMPTY_AGGREGATE;
  const avg = (fn: (l: Listing) => number) => list.reduce((sum, l) => sum + fn(l), 0) / list.length;
  const verifiedCount = list.filter((l) => l.verified).length;
  return {
    count: list.length,
    avgMatch: Math.round(avg((l) => l.match)),
    avgSavings: Math.round(avg((l) => discountPercent(l))),
    verifiedPct: Math.round((verifiedCount / list.length) * 100),
    avgCondition: Math.round(avg((l) => l.conditionScore)),
  };
}

/** The full-pool baseline the radar's second polygon is drawn against — computed once at module
 * load, not per render, since LISTINGS never changes. */
export const BASELINE_AGGREGATE: Aggregate = aggregate(LISTINGS);

// --- Radar geometry (SVG, trig-derived, rounded to 2dp per the hydration-safety rule) ----------

export const RADAR_AXES = [
  { key: "avgMatch", label: "Match" },
  { key: "avgSavings", label: "Savings" },
  { key: "verifiedPct", label: "Verified" },
  { key: "avgCondition", label: "Condition" },
] as const;

export type RadarAxisKey = (typeof RADAR_AXES)[number]["key"];

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function polarPoint(cx: number, cy: number, radius: number, angleDeg: number): [number, number] {
  const rad = (angleDeg * Math.PI) / 180;
  return [round2(cx + radius * Math.cos(rad)), round2(cy + radius * Math.sin(rad))];
}

export const AXIS_ANGLES = [-90, 0, 90, 180];

/** Builds the four axis-vertex points for a radar polygon from an Aggregate, scaled 0-100 -> 0-maxR. */
export function radarPoints(agg: Aggregate, cx: number, cy: number, maxR: number): [number, number][] {
  const values = RADAR_AXES.map((axis) => agg[axis.key]);
  return values.map((v, i) => polarPoint(cx, cy, (Math.max(0, Math.min(100, v)) / 100) * maxR, AXIS_ANGLES[i]));
}

export function pointsToPath(points: [number, number][]): string {
  return points.map(([x, y]) => `${x},${y}`).join(" ");
}

// --- Social proof ---------------------------------------------------------------------------

export interface Testimonial {
  name: string;
  role: string;
  quote: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    name: "Priya N.",
    role: "Bought a Tallboy CC",
    quote:
      "The inspection note mentioned the exact bearing replacement before I even asked. Saved $1,890 off retail and it arrived exactly as graded.",
  },
  {
    name: "Marcus D.",
    role: "Bought a Domane SL 6",
    quote:
      "I set my floor to Showroom-adjacent and the three bikes left were genuinely clean. No surprise scuffs when it showed up four days later.",
  },
  {
    name: "Elena R.",
    role: "Sold a Caledonia 5",
    quote:
      "repick's own grading matched what I disclosed within one condition tier. Listed Thursday, verified and sold by Monday.",
  },
];
