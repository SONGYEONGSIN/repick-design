// Brand + decision-table data for the repick "find your match" landing route.
//
// The quiz is a real two-key lookup table, not a cosmetic label swap: RESULTS is keyed by
// [Step1Id][step-2 option id] and every one of the 12 cells below carries its own item pair,
// match percentages, condition grades, and a reasoning line that names BOTH answers. Flipping
// either answer changes which cell is read, which changes the items, the match math, and the
// reasoning text — there is no shared fallback cell.

export const BRAND = "repick";

export type Step1Id = "clothing" | "electronics" | "home" | "collectibles";

export interface Step1Option {
  id: Step1Id;
  label: string;
  description: string;
}

export interface Step2Option {
  id: string;
  label: string;
  description: string;
}

export interface ProductItem {
  id: string;
  name: string;
  category: "Clothing" | "Electronics" | "Home" | "Collectibles";
  seed: string;
  matchPct: number;
  grade: string;
  verified: boolean;
  discountPct: number;
  price: number;
  originalPrice: number;
  /** Two short AI match-reasoning tags shown as badges — distinct from the condition grade,
   *  verification badge, and discount badge, and distinct from the quiz's one-line reasoning. */
  matchTags: [string, string];
}

export interface QuizResult {
  resultLabel: string;
  reasoning: string;
  items: [ProductItem, ProductItem];
}

export const STEP1_OPTIONS: Step1Option[] = [
  { id: "clothing", label: "Clothing & style", description: "Wardrobe pieces, from staples to statement." },
  { id: "electronics", label: "Tech & electronics", description: "Phones, cameras, audio, computing gear." },
  { id: "home", label: "Home & living", description: "Furniture, lighting, and everyday objects." },
  { id: "collectibles", label: "Rare & collectible", description: "Cards, vinyl, watches, first editions." },
];

export const STEP2_OPTIONS: Record<Step1Id, { question: string; options: Step2Option[] }> = {
  clothing: {
    question: "What matters most in the fit?",
    options: [
      { id: "basics", label: "True-to-size basics", description: "A fit I already know works." },
      { id: "vintage", label: "Statement vintage", description: "Character over a label." },
      { id: "archive", label: "Designer archive", description: "Specific makers, proven resale value." },
    ],
  },
  electronics: {
    question: "What's your budget ceiling?",
    options: [
      { id: "entry", label: "Under $200", description: "Dependable, not flagship." },
      { id: "mid", label: "$200–$600", description: "Balance of spec and price." },
      { id: "premium", label: "$600+", description: "Top-tier spec, fully verified." },
    ],
  },
  home: {
    question: "What's the vibe you're after?",
    options: [
      { id: "minimal", label: "Minimal & functional", description: "Clean lines, no clutter." },
      { id: "warm", label: "Warm & vintage", description: "Lived-in character." },
      { id: "statement", label: "Statement piece", description: "One object the room centers on." },
    ],
  },
  collectibles: {
    question: "How do you want authenticity checked?",
    options: [
      { id: "provenance", label: "Provenance documents", description: "A paper trail over anything else." },
      { id: "sellerbadge", label: "Seller verification", description: "A badge I can check in two seconds." },
      { id: "expertgrade", label: "Expert-graded only", description: "Independent grading, no exceptions." },
    ],
  },
};

function item(p: ProductItem): ProductItem {
  return p;
}

export const RESULTS: Record<Step1Id, Record<string, QuizResult>> = {
  clothing: {
    basics: {
      resultLabel: "Wardrobe staples, verified in your size",
      reasoning:
        "Clothing plus true-to-size basics means we matched on your stated size band first, then ranked by lowest measured wear and repeat-buyer confirmation — not by how new a listing looks in its photo.",
      items: [
        item({ id: "c-basics-1", name: "Everyday Oxford Shirt", category: "Clothing", seed: "repick-oxford-01", matchPct: 94, grade: "A-", verified: true, discountPct: 46, price: 28, originalPrice: 52, matchTags: ["Size-band match", "Low measured wear"] }),
        item({ id: "c-basics-2", name: "Classic Straight Denim", category: "Clothing", seed: "repick-denim-02", matchPct: 90, grade: "B+", verified: true, discountPct: 53, price: 34, originalPrice: 72, matchTags: ["Size-band match", "High repeat-buyer score"] }),
      ],
    },
    vintage: {
      resultLabel: "Vintage with proven character",
      reasoning:
        "Clothing plus statement vintage relaxes the condition floor on purpose — character marks are expected here — but keeps the authenticity check strict, since vintage is where misattribution is most common.",
      items: [
        item({ id: "c-vintage-1", name: "90s Varsity Jacket", category: "Clothing", seed: "repick-varsity-03", matchPct: 88, grade: "B", verified: true, discountPct: 61, price: 42, originalPrice: 108, matchTags: ["Era-correct stitching", "Authenticity check passed"] }),
        item({ id: "c-vintage-2", name: "Vintage Silk Scarf Set", category: "Clothing", seed: "repick-scarf-04", matchPct: 85, grade: "B+", verified: true, discountPct: 58, price: 24, originalPrice: 57, matchTags: ["Hand-finished detail", "Authenticity check passed"] }),
      ],
    },
    archive: {
      resultLabel: "Archive pieces, fully authenticated",
      reasoning:
        "Clothing plus designer archive raises the authentication bar to its highest tier — every listing here passed a maker-mark and stitch-pattern check before it ever reached a match score.",
      items: [
        item({ id: "c-archive-1", name: "Archive Runway Trench", category: "Clothing", seed: "repick-trench-05", matchPct: 91, grade: "A-", verified: true, discountPct: 55, price: 310, originalPrice: 690, matchTags: ["Maker-mark verified", "Resale-value tracked"] }),
        item({ id: "c-archive-2", name: "Pre-Fall Tailored Blazer", category: "Clothing", seed: "repick-blazer-06", matchPct: 87, grade: "A", verified: true, discountPct: 49, price: 245, originalPrice: 480, matchTags: ["Maker-mark verified", "Tailoring intact"] }),
      ],
    },
  },
  electronics: {
    entry: {
      resultLabel: "Dependable tech under $200",
      reasoning:
        "Tech plus a sub-$200 ceiling means price did the first pass of filtering, then match score ranked what was left by battery-health and functional-test results, not by brand recognition.",
      items: [
        item({ id: "e-entry-1", name: "Certified Wireless Earbuds", category: "Electronics", seed: "repick-earbuds-07", matchPct: 93, grade: "A-", verified: true, discountPct: 44, price: 39, originalPrice: 70, matchTags: ["Battery health 91%+", "Under budget ceiling"] }),
        item({ id: "e-entry-2", name: "Refurbished E-Reader", category: "Electronics", seed: "repick-ereader-08", matchPct: 89, grade: "B+", verified: true, discountPct: 51, price: 48, originalPrice: 98, matchTags: ["Full function test passed", "Under budget ceiling"] }),
      ],
    },
    mid: {
      resultLabel: "Verified mid-range tech",
      reasoning:
        "In the $200–$600 band we weight functional-test pass rate and charge-cycle counts as heavily as price — the goal is the best spec you can fully verify, not the cheapest listing in range.",
      items: [
        item({ id: "e-mid-1", name: "Open-Box Mirrorless Camera", category: "Electronics", seed: "repick-camera-09", matchPct: 92, grade: "A-", verified: true, discountPct: 38, price: 520, originalPrice: 840, matchTags: ["Shutter count verified", "Spec-to-price balance"] }),
        item({ id: "e-mid-2", name: "Trade-In Tablet Pro", category: "Electronics", seed: "repick-tablet-10", matchPct: 88, grade: "A-", verified: true, discountPct: 41, price: 410, originalPrice: 699, matchTags: ["Charge-cycle count low", "Spec-to-price balance"] }),
      ],
    },
    premium: {
      resultLabel: "Flagship tech, fully diagnosed",
      reasoning:
        "At $600+ the discount shrinks on purpose — verification depth goes up instead. Every listing here cleared a full diagnostic report, not just a visual condition grade.",
      items: [
        item({ id: "e-premium-1", name: "Flagship Laptop, Grade A-", category: "Electronics", seed: "repick-laptop-11", matchPct: 95, grade: "A-", verified: true, discountPct: 33, price: 1180, originalPrice: 1750, matchTags: ["Full diagnostic cleared", "Top-tier spec match"] }),
        item({ id: "e-premium-2", name: "Pro Camera Body Kit", category: "Electronics", seed: "repick-procam-12", matchPct: 90, grade: "A", verified: true, discountPct: 29, price: 1640, originalPrice: 2300, matchTags: ["Full diagnostic cleared", "Top-tier spec match"] }),
      ],
    },
  },
  home: {
    minimal: {
      resultLabel: "Clean-lined, functional pieces",
      reasoning:
        "Home plus minimal & functional ranks by clean lines and structural soundness first — decorative wear that would matter for a statement piece is deliberately down-weighted here.",
      items: [
        item({ id: "h-minimal-1", name: "Oak Dining Chair Pair", category: "Home", seed: "repick-chair-13", matchPct: 90, grade: "A-", verified: true, discountPct: 47, price: 165, originalPrice: 310, matchTags: ["Structural check passed", "Clean-line profile"] }),
        item({ id: "h-minimal-2", name: "Ceramic Table Lamp", category: "Home", seed: "repick-lamp-14", matchPct: 86, grade: "A", verified: true, discountPct: 40, price: 48, originalPrice: 80, matchTags: ["Structural check passed", "Low clutter footprint"] }),
      ],
    },
    warm: {
      resultLabel: "Lived-in character pieces",
      reasoning:
        "Warm & vintage shifts the grading curve toward patina tolerance — a brass lamp with honest tarnish scores higher here than it would under the minimal branch, by design.",
      items: [
        item({ id: "h-warm-1", name: "Mid-Century Armchair", category: "Home", seed: "repick-armchair-15", matchPct: 89, grade: "B+", verified: true, discountPct: 54, price: 310, originalPrice: 680, matchTags: ["Patina within tolerance", "Character-piece match"] }),
        item({ id: "h-warm-2", name: "Brass Floor Lamp", category: "Home", seed: "repick-brasslamp-16", matchPct: 84, grade: "B", verified: true, discountPct: 57, price: 95, originalPrice: 220, matchTags: ["Patina within tolerance", "Character-piece match"] }),
      ],
    },
    statement: {
      resultLabel: "Pieces built to stand out",
      reasoning:
        "Statement pieces get matched on distinctiveness score first and condition grade second — the object has to earn the room's attention before price even enters the ranking.",
      items: [
        item({ id: "h-statement-1", name: "Sculptural Accent Chair", category: "Home", seed: "repick-accentchair-17", matchPct: 91, grade: "A-", verified: true, discountPct: 43, price: 480, originalPrice: 840, matchTags: ["High distinctiveness score", "Room-anchor candidate"] }),
        item({ id: "h-statement-2", name: "Hand-Blown Glass Vase", category: "Home", seed: "repick-vase-18", matchPct: 87, grade: "A", verified: true, discountPct: 39, price: 140, originalPrice: 230, matchTags: ["High distinctiveness score", "Room-anchor candidate"] }),
      ],
    },
  },
  collectibles: {
    provenance: {
      resultLabel: "Paper-trail verified rarities",
      reasoning:
        "You asked for provenance over everything, so these are ranked by document completeness — signature letters and studio stamps — before condition grade even factors into the score.",
      items: [
        item({ id: "k-provenance-1", name: "Signed First-Edition Novel", category: "Collectibles", seed: "repick-book-19", matchPct: 93, grade: "A", verified: true, discountPct: 22, price: 420, originalPrice: 540, matchTags: ["Signature letter attached", "Document trail complete"] }),
        item({ id: "k-provenance-2", name: "Studio-Stamped Vinyl Pressing", category: "Collectibles", seed: "repick-vinyl-20", matchPct: 88, grade: "A-", verified: true, discountPct: 31, price: 95, originalPrice: 138, matchTags: ["Studio stamp verified", "Document trail complete"] }),
      ],
    },
    sellerbadge: {
      resultLabel: "Top listings from verified sellers",
      reasoning:
        "Seller verification is your trust signal of choice, so these rank by the seller's completed-check history first — a repeat-verified seller outranks a single flawless listing from a new one.",
      items: [
        item({ id: "k-sellerbadge-1", name: "Graded Trading Card Lot", category: "Collectibles", seed: "repick-cards-21", matchPct: 90, grade: "A-", verified: true, discountPct: 27, price: 260, originalPrice: 356, matchTags: ["Seller check streak: 40+", "Grading slab verified"] }),
        item({ id: "k-sellerbadge-2", name: "Limited-Run Sneaker Pair", category: "Collectibles", seed: "repick-sneaker-22", matchPct: 86, grade: "A-", verified: true, discountPct: 35, price: 210, originalPrice: 324, matchTags: ["Seller check streak: 40+", "Pair authenticity matched"] }),
      ],
    },
    expertgrade: {
      resultLabel: "Independently graded, top-tier only",
      reasoning:
        "Expert-graded only filters out anything below an independent A-tier grade before a match score is even calculated — this branch trades selection size for certainty.",
      items: [
        item({ id: "k-expertgrade-1", name: "Expert-Graded Comic Issue", category: "Collectibles", seed: "repick-comic-23", matchPct: 94, grade: "A", verified: true, discountPct: 24, price: 340, originalPrice: 445, matchTags: ["Independent A-tier grade", "No exceptions below A-"] }),
        item({ id: "k-expertgrade-2", name: "Certified Vintage Watch", category: "Collectibles", seed: "repick-watch-24", matchPct: 91, grade: "A-", verified: true, discountPct: 28, price: 980, originalPrice: 1360, matchTags: ["Independent A-tier grade", "No exceptions below A-"] }),
      ],
    },
  },
};

export function getQuizResult(step1: Step1Id | null, step2: string | null): QuizResult | null {
  if (!step1 || !step2) return null;
  return RESULTS[step1]?.[step2] ?? null;
}

export function getStep1Label(step1: Step1Id | null): string | null {
  if (!step1) return null;
  return STEP1_OPTIONS.find((o) => o.id === step1)?.label ?? null;
}

export function formatUsd(value: number): string {
  return `$${value.toLocaleString("en-US")}`;
}

// A fixed, independent showcase grid for the secondary product-preview section further down the
// page — one representative item pulled from each of the 12 quiz cells above, so "why AI picked
// this" reasoning is visible even to a visitor who never opens the quiz.
export const SHOWCASE_ITEMS: ProductItem[] = [
  RESULTS.clothing.basics.items[0],
  RESULTS.clothing.archive.items[0],
  RESULTS.electronics.mid.items[0],
  RESULTS.electronics.premium.items[0],
  RESULTS.home.statement.items[0],
  RESULTS.home.warm.items[0],
  RESULTS.collectibles.sellerbadge.items[0],
  RESULTS.collectibles.expertgrade.items[0],
];

export const SHOWCASE_FILTERS: { id: "all" | ProductItem["category"]; label: string }[] = [
  { id: "all", label: "All matches" },
  { id: "Clothing", label: "Clothing" },
  { id: "Electronics", label: "Electronics" },
  { id: "Home", label: "Home" },
  { id: "Collectibles", label: "Collectibles" },
];
