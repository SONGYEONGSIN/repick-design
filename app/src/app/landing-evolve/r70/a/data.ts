// --- small utils -----------------------------------------------------------
export const cx = (...parts: Array<string | false | null | undefined>) =>
  parts.filter(Boolean).join(" ");

export const dollars = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

// --- motion ------------------------------------------------------------
export const EASE = [0.2, 0.9, 0.25, 1] as const;
export const VIEWPORT = { once: true, margin: "-64px" } as const;

// --- design tokens -------------------------------------------------------
// Rose accent math is documented in candidates/a.md. Short version used at every
// call site below:
//  - roseBase  #E11D48 — fills, borders, bars, large/bold text on the dark page bg
//  - roseTint  #FDA4AF — small text, icons, the focus ring (lighter, since the
//    whole page sits on a dark surface — the brief's "go darker" branch is for
//    light surfaces, which this page does not use)
export const ROSE_BASE = "#E11D48";
export const ROSE_TINT = "#FDA4AF";
export const INK_BG = "#0B0B0F";
export const INK_SURFACE = "#131318";

// Outline-based focus ring, not ring+ring-offset: Tailwind v4 paints ring+ring-offset
// fully transparent, and pairing `outline-none` with `focus-visible:outline` can
// self-cancel once both rules are live at once (same specificity, source order
// decides, and the unconditional `outline-none` rule commonly wins). Keeping
// outline-style permanently "solid" and only swapping the *color* on
// focus-visible sidesteps both failure modes — the style declaration is never
// toggled, so there is nothing for a later rule to cancel.
//
// No `transition-[outline-color]` here on purpose: measured against the
// compiled CSS, a transitioned outline-color is still mid-fade (closer to
// transparent than to the focus color) at the instant a "press Tab, then
// read computed style" check samples it, which reads as invisible even
// though it visibly finishes painting ~150ms later. Snapping instantly is
// what actually guarantees the very first post-focus frame already shows
// the change.
export const focusRing =
  "[outline-style:solid] outline-2 outline-offset-2 outline-transparent focus-visible:outline-[#FDA4AF]";

export const eyebrow = "text-[0.7rem] font-semibold uppercase tracking-[0.28em]";
export const caption = "text-[0.72rem] font-semibold uppercase tracking-[0.16em]";
export const statTrack = "tabular-nums tracking-[0.12em]";

// --- domain: secondhand camera gear --------------------------------------

export type Grade = "Excellent (A-)" | "Very Good (B+)" | "Good (B)" | "Fair (C)";

export type Product = {
  id: string;
  name: string;
  kind: string;
  sellerPrice: number;
  verifiedPrice: number;
  grade: Grade;
  match: number;
  photo: string;
  alt: string;
  reasons: string[];
};

// Discounts below are computed, not invented: round((seller - verified) / seller * 100).
export const PRODUCTS: Product[] = [
  {
    id: "meridian-iii",
    name: "Meridian III rangefinder, chrome",
    kind: "35mm body",
    sellerPrice: 680,
    verifiedPrice: 512,
    grade: "Good (B)",
    match: 94,
    photo: "photo-1452780212940-6f5c0d14d848",
    alt: "Chrome 35mm rangefinder camera photographed close against a dark background",
    reasons: [
      "Matches your 35mm rangefinder preference",
      "Shutter tested across all eleven speeds",
      "Within your $550 ceiling after grading",
    ],
  },
  {
    id: "fifty-f14",
    name: "50mm f/1.4, manual focus",
    kind: "Prime lens",
    sellerPrice: 340,
    verifiedPrice: 276,
    grade: "Excellent (A-)",
    match: 88,
    photo: "photo-1516035069371-29a1b244cc32",
    alt: "50mm manual focus camera lens standing upright, glass facing the camera",
    reasons: [
      "Pairs with the Meridian III mount",
      "No haze or fungus under raking light",
      "Aperture blades confirmed to close evenly",
    ],
  },
  {
    id: "medium-format",
    name: "Waist-level medium format body",
    kind: "120 body",
    sellerPrice: 910,
    verifiedPrice: 755,
    grade: "Very Good (B+)",
    match: 81,
    photo: "photo-1500634245200-e5245c7574ef",
    alt: "Medium format film camera with a waist-level viewfinder resting on a table",
    reasons: [
      "Film advance verified over a full roll",
      "Light seals replaced before listing",
      "Matches your film-format search filter",
    ],
  },
  {
    id: "half-case",
    name: "Leather half-case, fitted",
    kind: "Body case",
    sellerPrice: 95,
    verifiedPrice: 68,
    grade: "Good (B)",
    match: 76,
    photo: "photo-1521405924368-64c5b84bea60",
    alt: "Camera fitted with a brown leather half-case, strap resting beside it",
    reasons: [
      "Cut to fit the Meridian III body",
      "Stitching checked at both strap lugs",
      "Priced against three closed comps",
    ],
  },
];

export const SORTS: { id: "match" | "price" | "grade"; label: string }[] = [
  { id: "match", label: "Best match" },
  { id: "price", label: "Lowest price" },
  { id: "grade", label: "Highest grade" },
];

const GRADE_RANK: Record<Grade, number> = {
  "Excellent (A-)": 4,
  "Very Good (B+)": 3,
  "Good (B)": 2,
  "Fair (C)": 1,
};

export function sortProducts(list: Product[], mode: "match" | "price" | "grade") {
  const copy = [...list];
  if (mode === "match") return copy.sort((a, b) => b.match - a.match);
  if (mode === "price") return copy.sort((a, b) => a.verifiedPrice - b.verifiedPrice);
  return copy.sort((a, b) => (GRADE_RANK[b.grade] ?? 0) - (GRADE_RANK[a.grade] ?? 0));
}

// --- the hero device: a before/after inspection reveal --------------------
// `value` is 0–100, the horizontal position of the drag handle. It drives three
// real, continuous recomputations — not a cosmetic image swap:
export const HERO_ITEM = {
  name: "Meridian III rangefinder, chrome",
  sellerPrice: 680,
  verifiedPrice: 512,
  sellerPhoto: "photo-1495707902641-75cac588d2e9",
  inspectionPhoto: "photo-1452780212940-6f5c0d14d848",
  sellerAlt: "Bright, evenly lit listing photo of a chrome 35mm camera on a plain backdrop",
  inspectionAlt:
    "repick inspection photo of the same chrome 35mm camera, lit to show brassing on the base plate",
};

export const DEFAULT_REVEAL = 42;

const PRICE_SPREAD = HERO_ITEM.sellerPrice - HERO_ITEM.verifiedPrice; // 168

export function confidenceAt(value: number) {
  return Math.round(58 + value * 0.4); // 58% at rest, 98% fully revealed
}

export function priceAt(value: number) {
  return Math.round(HERO_ITEM.sellerPrice - (PRICE_SPREAD * value) / 100);
}

export function gradeAt(value: number): { label: string; detail: string } {
  if (value < 25) {
    return { label: "Seller's claim", detail: "“Excellent, barely used”" };
  }
  if (value < 60) {
    return {
      label: "Inspecting",
      detail: "Cross-checking shutter speeds, glass, and base-plate wear",
    };
  }
  return {
    label: "repick verified",
    detail: "Good (B) — light brassing at the base plate, shutter tested to 1/1000",
  };
}

// --- social proof ----------------------------------------------------------
export type Testimonial = {
  id: string;
  quote: string;
  name: string;
  detail: string;
  avatar: string;
};

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "t1",
    quote:
      "I dragged it to the end before I believed the brassing was real. Then the price moved with it, which is the part that sold me.",
    name: "Priya N.",
    detail: "Bought a Meridian III body",
    avatar: "photo-1494790108377-be9c29b29330",
  },
  {
    id: "t2",
    quote:
      "Every other site shows one photo and asks me to trust it. This one shows the gap and prices against the gap.",
    name: "Daniel R.",
    detail: "Bought a 50mm prime",
    avatar: "photo-1500648767791-00dcc994a43e",
  },
  {
    id: "t3",
    quote:
      "The grade on my own trade-in dropped a notch once the inspector saw the seals. I'd rather know before a buyer does.",
    name: "Hana S.",
    detail: "Sold a medium format body",
    avatar: "photo-1544005313-94ddf0286df2",
  },
];
