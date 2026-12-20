// Gradeline — condition-graded sneaker resale. Every number below is fixed by hand; nothing here
// reads the clock or a random source, so the hero computes the same grade from the same tag set
// every time it is loaded.

export const MARKETPLACE_NAME = "Gradeline";
export const PRODUCT_NAME = "Horizon Trail 3";
export const PRODUCT_BRAND = "Horizon Run Co.";
export const PRODUCT_SIZE = "Men's 10 / Women's 11.5";
export const BASE_PRICE_USD = 180;
export const PRODUCT_IMAGE_SRC =
  "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=1400&q=80";
export const PRODUCT_IMAGE_ALT =
  "Side profile of a white and grey Horizon Trail 3 running sneaker on a plain background";

export type Severity = "Light" | "Moderate";

export type Defect = {
  id: string;
  name: string;
  /** Position of the hotspot, as a percentage of the image's width/height. */
  x: number;
  y: number;
  deductionUsd: number;
  severity: Severity;
  note: string;
};

// Ordered left (toe) to right (heel) across the shoe, which is also the tab order a keyboard
// user moving through the hotspots gets.
export const DEFECTS: Defect[] = [
  {
    id: "toe-scuff",
    name: "Toe cap scuff",
    x: 17,
    y: 70,
    deductionUsd: 8,
    severity: "Light",
    note: "Surface abrasion on the rubber toe cap. Cosmetic only, no material loss.",
  },
  {
    id: "eyelet-fray",
    name: "Lace eyelet fray",
    x: 37,
    y: 27,
    deductionUsd: 9,
    severity: "Light",
    note: "Thread fraying at one lace eyelet. No structural effect on lacing.",
  },
  {
    id: "midsole-yellow",
    name: "Midsole yellowing",
    x: 50,
    y: 83,
    deductionUsd: 14,
    severity: "Moderate",
    note: "UV oxidation along the foam midsole, visible as a discoloration band.",
  },
  {
    id: "lateral-scratch",
    name: "Lateral panel scratch",
    x: 58,
    y: 49,
    deductionUsd: 12,
    severity: "Light",
    note: "Hairline scratch through the side panel coating, doesn't reach the mesh underneath.",
  },
  {
    id: "heel-wear",
    name: "Heel counter wear",
    x: 81,
    y: 41,
    deductionUsd: 18,
    severity: "Moderate",
    note: "Compression creasing where the heel counter has broken in against an ankle.",
  },
];

export const MAX_DEDUCTION_USD = DEFECTS.reduce((sum, d) => sum + d.deductionUsd, 0); // 61

/** Sum of the deductions for the given set of tagged defect ids. */
export function computeDeductionTotal(taggedIds: readonly string[]): number {
  const tagged = new Set(taggedIds);
  return DEFECTS.filter((d) => tagged.has(d.id)).reduce((sum, d) => sum + d.deductionUsd, 0);
}

/** Deterministic grade from a cumulative deduction total — same input, same grade, always. */
export function gradeFromDeduction(total: number): string {
  if (total <= 0) return "A";
  if (total <= 15) return "A-";
  if (total <= 35) return "B+";
  if (total <= 55) return "B";
  return "C+";
}

export function computeFinalPrice(total: number): number {
  return BASE_PRICE_USD - total;
}

export type GradeBand = { range: string; grade: string; note: string };

export const GRADE_BANDS: GradeBand[] = [
  { range: "$0", grade: "A", note: "No flagged wear anywhere on the shoe" },
  { range: "$1 – $15", grade: "A-", note: "One light cosmetic flag" },
  { range: "$16 – $35", grade: "B+", note: "Two light flags, or one moderate" },
  { range: "$36 – $55", grade: "B", note: "Three to four flags across separate zones" },
  { range: "$56+", grade: "C+", note: "Flagged on nearly every zone we check" },
];

export type NetworkStat = { id: string; value: string; label: string };

export const NETWORK_STATS: NetworkStat[] = [
  { id: "inspectors", value: "212", label: "independent inspectors trained on this rubric" },
  { id: "zones", value: "5", label: "condition zones checked on every pair before listing" },
  { id: "turnaround", value: "48 hr", label: "from drop-off to a published, tagged listing" },
];
