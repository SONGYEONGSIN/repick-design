// Five fixed sample photos. Selecting one swaps which row of this table renders —
// grade, deductions and payout all come from the same object, nothing is recomputed
// from chance.

export type Category = "cosmetic" | "mechanical" | "completeness";

export interface Deduction {
  label: string;
  detail: string;
  amount: number;
  category: Category;
}

export interface SampleItem {
  id: string;
  name: string;
  kind: string;
  photoId: string;
  alt: string;
  grade: string;
  gradeNote: string;
  baseEstimate: number;
  deductions: Deduction[];
}

export const CATEGORY_LABEL: Record<Category, string> = {
  cosmetic: "Surface & cosmetic",
  mechanical: "Function & mechanical",
  completeness: "Completeness & accessories",
};

export const SAMPLE_ITEMS: SampleItem[] = [
  {
    id: "sneaker",
    name: "Air Pegasus '89",
    kind: "Sneakers, size 10",
    photoId: "1549298916-b41d501d3772",
    alt: "A single athletic sneaker photographed on a plain background",
    grade: "B",
    gradeNote: "Wearable, visibly used",
    baseEstimate: 148,
    deductions: [
      {
        label: "Outsole separation, right heel",
        detail: "Full-depth split along the back third of the sole — needs a re-glue before resale.",
        amount: 18,
        category: "mechanical",
      },
      {
        label: "Yellowing, midsole foam",
        detail: "UV oxidation across both midsoles, consistent with age rather than wear.",
        amount: 9,
        category: "cosmetic",
      },
      {
        label: "Original box missing",
        detail: "Ships loose — knocks the completeness line down a notch.",
        amount: 6,
        category: "completeness",
      },
    ],
  },
  {
    id: "camera",
    name: "35mm rangefinder body",
    kind: "Film camera",
    photoId: "1516035069371-29a1b244cc32",
    alt: "A vintage film camera lens photographed in close-up",
    grade: "B+",
    gradeNote: "Shoots clean, cosmetic wear only",
    baseEstimate: 210,
    deductions: [
      {
        label: "Light leak, film door seal",
        detail: "Foam light seal has gone tacky — visible fogging on the last two test rolls.",
        amount: 22,
        category: "mechanical",
      },
      {
        label: "Shutter drag below 1/30s",
        detail: "Slow speeds run inconsistent; everything above 1/30s tests on spec.",
        amount: 14,
        category: "mechanical",
      },
    ],
  },
  {
    id: "watch",
    name: "Automatic field watch",
    kind: "Watch, steel case",
    photoId: "1524592094714-0f0654e20314",
    alt: "A steel-cased wristwatch photographed on a wrist",
    grade: "C+",
    gradeNote: "Runs fine, parts don't all match",
    baseEstimate: 175,
    deductions: [
      {
        label: "Hairline crack, crystal edge",
        detail: "Surface crack at the 4 o'clock rim, doesn't reach the dial.",
        amount: 28,
        category: "cosmetic",
      },
      {
        label: "Bracelet stretch, 3 links",
        detail: "Side-to-side play across three center links, tightenable but present.",
        amount: 15,
        category: "mechanical",
      },
      {
        label: "Aftermarket crown",
        detail: "Replacement crown doesn't match the original finish.",
        amount: 12,
        category: "completeness",
      },
    ],
  },
  {
    id: "backpack",
    name: "30L canvas daypack",
    kind: "Backpack",
    photoId: "1553062407-98eeb64c6a62",
    alt: "A canvas backpack photographed flat against a plain surface",
    grade: "A-",
    gradeNote: "Near-new, two small marks",
    baseEstimate: 96,
    deductions: [
      {
        label: "Ink mark, front pocket",
        detail: "Pen mark roughly the size of a thumbnail, surface-level only.",
        amount: 7,
        category: "cosmetic",
      },
      {
        label: "Zipper pull replaced",
        detail: "Main compartment pull isn't the original hardware.",
        amount: 4,
        category: "completeness",
      },
    ],
  },
  {
    id: "jacket",
    name: "Waxed cotton field jacket",
    kind: "Jacket, size L",
    photoId: "1551028719-00167b16eac5",
    alt: "A waxed cotton jacket photographed on a hanger",
    grade: "D+",
    gradeNote: "Wearable, needs real repair",
    baseEstimate: 132,
    deductions: [
      {
        label: "Torn lining, left sleeve",
        detail: "Roughly four inches of seam torn free from the shell at the cuff.",
        amount: 26,
        category: "mechanical",
      },
      {
        label: "Missing 2 of 6 buttons",
        detail: "Front placket is short two buttons, both front-facing.",
        amount: 14,
        category: "completeness",
      },
      {
        label: "Water staining, hem",
        detail: "Discoloration banding the bottom two inches, both sides.",
        amount: 10,
        category: "cosmetic",
      },
      {
        label: "Odor, needs professional clean",
        detail: "Storage odor strong enough to flag for a pre-sale clean.",
        amount: 8,
        category: "cosmetic",
      },
    ],
  },
];

export function totalDeduction(item: SampleItem): number {
  return item.deductions.reduce((sum, d) => sum + d.amount, 0);
}

export function payout(item: SampleItem): number {
  return item.baseEstimate - totalDeduction(item);
}

// Sum of every deduction across all five reference teardowns — used as the
// social-proof figure below. Computed here, not typed in as a separate number.
export const TOTAL_CAUGHT = SAMPLE_ITEMS.reduce((sum, item) => sum + totalDeduction(item), 0);

export interface CategoryStat {
  category: Category;
  count: number;
  sum: number;
  average: number;
}

export function categoryStats(): CategoryStat[] {
  const byCategory = new Map<Category, { count: number; sum: number }>();
  for (const item of SAMPLE_ITEMS) {
    for (const d of item.deductions) {
      const prev = byCategory.get(d.category) ?? { count: 0, sum: 0 };
      byCategory.set(d.category, { count: prev.count + 1, sum: prev.sum + d.amount });
    }
  }
  return (Object.keys(CATEGORY_LABEL) as Category[]).map((category) => {
    const entry = byCategory.get(category) ?? { count: 0, sum: 0 };
    return {
      category,
      count: entry.count,
      sum: entry.sum,
      average: entry.count === 0 ? 0 : Math.round(entry.sum / entry.count),
    };
  });
}
