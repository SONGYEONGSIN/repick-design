// Six fixed listings. Nothing here is random or time-based — every field is a literal so the
// same six cards render the same way on every load, and the aggregate math below is derived
// from this one array rather than tracked as a separate counter anywhere in the UI.

export type Category = "jacket" | "camera" | "sneaker" | "watch" | "backpack" | "lamp";

export interface Listing {
  id: string;
  category: Category;
  name: string;
  kind: string;
  /** Letter grade shown on the revealed card itself. */
  grade: string;
  /** Numeric grade point on a 0-4.0 scale, the field the aggregate average actually reads. */
  gradePoint: number;
  /** Estimated payout in USD if this item sold today. */
  payout: number;
  /** How many fixed scuff-mark strokes the "before" half of the illustration draws (0-4). */
  beforeMarks: number;
  authNote: string;
}

export const LISTINGS: Listing[] = [
  {
    id: "jacket",
    category: "jacket",
    name: "Waxed Cotton Field Jacket",
    kind: "Jacket, size L",
    grade: "B+",
    gradePoint: 3.3,
    payout: 162,
    beforeMarks: 2,
    authNote: "Hang-tag stitch pattern matched to brand archive.",
  },
  {
    id: "camera",
    category: "camera",
    name: "35mm Rangefinder Camera",
    kind: "Film camera",
    grade: "A-",
    gradePoint: 3.7,
    payout: 268,
    beforeMarks: 1,
    authNote: "Serial number matched to the manufacturer ledger.",
  },
  {
    id: "sneaker",
    category: "sneaker",
    name: "Trail Running Sneaker",
    kind: "Sneakers, size 10",
    grade: "B",
    gradePoint: 3.0,
    payout: 118,
    beforeMarks: 3,
    authNote: "Midsole mold code cross-checked against the box label.",
  },
  {
    id: "watch",
    category: "watch",
    name: "Automatic Field Watch",
    kind: "Watch, steel case",
    grade: "C+",
    gradePoint: 2.3,
    payout: 141,
    beforeMarks: 4,
    authNote: "Movement photographed and confirmed by our horologist partner.",
  },
  {
    id: "backpack",
    category: "backpack",
    name: "30L Canvas Daypack",
    kind: "Backpack",
    grade: "A",
    gradePoint: 4.0,
    payout: 96,
    beforeMarks: 1,
    authNote: "Hardware stamp matched to current-season tooling.",
  },
  {
    id: "lamp",
    category: "lamp",
    name: "Mid-Century Desk Lamp",
    kind: "Desk lamp",
    grade: "B-",
    gradePoint: 2.7,
    payout: 84,
    beforeMarks: 2,
    authNote: "UL label verified and wiring inspected in-house.",
  },
];

export const TOTAL_LISTINGS = LISTINGS.length;

export interface Aggregate {
  count: number;
  total: number;
  /** null only when count is 0 — the one boundary every consumer must handle explicitly. */
  averageGrade: number | null;
  totalPayout: number;
  revealedItems: Listing[];
}

/**
 * The single source of truth for every number this page shows about the reveal grid. It reads
 * straight off the Set of revealed ids and the fixed LISTINGS array — there is no parallel
 * counter anywhere that could drift from the actual revealed set.
 */
export function buildAggregate(revealedIds: ReadonlySet<string>): Aggregate {
  const revealedItems = LISTINGS.filter((item) => revealedIds.has(item.id));
  const count = revealedItems.length;
  const averageGrade =
    count === 0
      ? null
      : Math.round((revealedItems.reduce((sum, item) => sum + item.gradePoint, 0) / count) * 100) / 100;
  const totalPayout = revealedItems.reduce((sum, item) => sum + item.payout, 0);
  return { count, total: TOTAL_LISTINGS, averageGrade, totalPayout, revealedItems };
}

/**
 * The one sentence reused, verbatim, in the Value section and the Closing CTA — so the numbers
 * that reach the end of the page are provably the same numbers the hero grid produced, not a
 * second hand-typed copy of them. Handles the 0-revealed boundary as its own branch (no
 * "average of 0", no "$0 potential payout" implying an empty set is worth something).
 */
export function echoSentence(agg: Aggregate): string {
  if (agg.count === 0) {
    return "Verify your first listing above and this sentence starts counting with you.";
  }
  const listingWord = agg.count === 1 ? "listing" : "listings";
  const average = agg.averageGrade !== null ? agg.averageGrade.toFixed(2) : "—";
  const payout = agg.totalPayout.toLocaleString("en-US");
  return `You've verified ${agg.count} of ${agg.total} ${listingWord} — averaging grade ${average} out of 4.0, for a potential payout of $${payout} if you sold all ${agg.count} today.`;
}
