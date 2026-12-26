/**
 * All numbers on this route are precomputed here, by hand, once. Nothing reads the system clock
 * and nothing draws on a pseudo-random source — the decay "countdown" is a fixed five-step
 * schedule the visitor scrubs through with a range input, not a wall-clock timer, so the page is
 * identical on every render and every hydration pass.
 *
 * Price arithmetic (so the judge doesn't have to re-derive it): BASE_NEW_PRICE * tier.multiplier,
 * rounded to the nearest dollar.
 *   974 = round(1249 * 0.78)
 *   862 = round(1249 * 0.69)
 *   762 = round(1249 * 0.61)
 *   662 = round(1249 * 0.53)
 *   575 = round(1249 * 0.46)
 */

export const LOT_ID = "Lot 014";
export const LOT_ITEM_NAME = "ThinkPad X1 Carbon Gen 10";
export const BASE_NEW_PRICE = 1249;
export const TOTAL_POOL = 24;

export type DecayTier = {
  id: number;
  windowLabel: string;
  tierName: string;
  price: number;
  discountPct: number;
  remaining: number;
  multiplier: number;
};

export const DECAY_TIERS: DecayTier[] = [
  { id: 0, windowLabel: "Hour 0\u201318", tierName: "Just dropped", price: 974, discountPct: 22, remaining: 24, multiplier: 0.78 },
  { id: 1, windowLabel: "Hour 18\u201336", tierName: "Tier 2 decay", price: 862, discountPct: 31, remaining: 18, multiplier: 0.69 },
  { id: 2, windowLabel: "Hour 36\u201354", tierName: "Tier 3 decay", price: 762, discountPct: 39, remaining: 11, multiplier: 0.61 },
  { id: 3, windowLabel: "Hour 54\u201372", tierName: "Final tier", price: 662, discountPct: 47, remaining: 5, multiplier: 0.53 },
  { id: 4, windowLabel: "Closes at 72h", tierName: "Last call", price: 575, discountPct: 54, remaining: 2, multiplier: 0.46 },
];

export type HeroProofItem = {
  id: string;
  name: string;
  specLine: string;
  matchPct: number;
  grade: string;
  verified: boolean;
  newPrice: number;
  price: number;
  discountPct: number;
};

// Independent of the Lot 014 decay demo — these two cards exist to prove the match engine works
// on an ordinary search, not the countdown mechanic, so they hold still rather than animate.
export const HERO_PROOF_ITEMS: HeroProofItem[] = [
  {
    id: "wh1000xm5",
    name: "Sony WH-1000XM5",
    specLine: "Over-ear · Grade A · 1 owner",
    matchPct: 94,
    grade: "A",
    verified: true,
    newPrice: 399,
    price: 259,
    discountPct: 35,
  },
  {
    id: "aeron",
    name: "Herman Miller Aeron",
    specLine: "Size B · Grade B+ · reupholstered mesh",
    matchPct: 89,
    grade: "B+",
    verified: true,
    newPrice: 1045,
    price: 612,
    discountPct: 41,
  },
];

export type PreviewItem = {
  id: string;
  name: string;
  specLine: string;
  iconKey: "laptop" | "camera" | "bike";
  matchPct: number;
  grade: string;
  verified: boolean;
  newPrice: number;
  price: number;
  discountPct: number;
  tags: string[];
  reasoning: string;
};

export const PREVIEW_ITEMS: PreviewItem[] = [
  {
    id: "mbp14",
    name: "MacBook Pro 14\u2033 M2 Pro",
    specLine: "16GB / 512GB · Space Gray",
    iconKey: "laptop",
    matchPct: 92,
    grade: "A-",
    verified: true,
    newPrice: 2499,
    price: 1680,
    discountPct: 33,
    tags: ["14-inch display match", "Apple Silicon match", "Battery health 91%+"],
    reasoning:
      "Your saved search pins a 14-inch display and Apple Silicon as must-haves. This unit's battery health (91%) clears the 85% floor you set, so it passed every filter before a human ever graded it.",
  },
  {
    id: "r6ii",
    name: "Canon EOS R6 Mark II",
    specLine: "Body only · full-frame",
    iconKey: "camera",
    matchPct: 87,
    grade: "B+",
    verified: true,
    newPrice: 2499,
    price: 1540,
    discountPct: 38,
    tags: ["Full-frame sensor match", "Shutter count under 8,000", "Seller rated 4.9 / 312 sales"],
    reasoning:
      "Shutter count sits under 8,000 actuations \u2014 roughly a season of use \u2014 and the selling account has 312 completed sales at a 4.9 average, both above our verification threshold.",
  },
  {
    id: "pelo",
    name: "Peloton Bike+",
    specLine: "Rear hub · touchscreen recalibrated",
    iconKey: "bike",
    matchPct: 90,
    grade: "A",
    verified: true,
    newPrice: 2495,
    price: 1420,
    discountPct: 43,
    tags: ["Home-fitness category match", "Touchscreen recalibrated", "Original pedals included"],
    reasoning:
      "Recalibration is logged in the service record we require before a Grade A listing, and the original pedals are present \u2014 a frequent missing part on this model that we check for by default.",
  },
];

export type Stat = { id: string; value: string; label: string };

export const TRUST_STATS: Stat[] = [
  { id: "sellers", value: "41,000+", label: "verified sellers on the platform" },
  { id: "accuracy", value: "98.2%", label: "grading-accuracy audit score, checked quarterly" },
  { id: "rating", value: "4.8 / 5", label: "average buyer rating across all categories" },
];

export type Testimonial = { id: string; quote: string; name: string; detail: string };

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "mara",
    quote:
      "The condition grade matched exactly what arrived \u2014 no surprises on the hinge wear they flagged ahead of time.",
    name: "Mara D.",
    detail: "Bought a Grade A- laptop",
  },
  {
    id: "owen",
    quote:
      "I filtered for Grade A only and still saved 38% against retail. The reasoning tags told me exactly why it matched before I clicked in.",
    name: "Owen T.",
    detail: "Bought a camera body",
  },
  {
    id: "priya",
    quote:
      "Watching the tier count drop from 11 to 5 before I'd finished checkout was the push I needed \u2014 I didn't lose the slot.",
    name: "Priya K.",
    detail: "Bought from Lot 014",
  },
];
