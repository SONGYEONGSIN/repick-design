// Deterministic inspection-memo model for one listing: a Canon EOS R6 Mark II
// + RF 24-105mm kit. No Math.random / Date.now / new Date anywhere — every
// number AND every sentence of generated memo text on this page is a pure
// function of the three wear selections below, assembled from fixed template
// fragments. The same three selections always produce the same memo, the
// same grade, the same price, and the same closing-CTA line, everywhere they
// are read.
//
// This is a structured INSPECTION-MEMO document, not a transcript: there is
// no back-and-forth, no turn-taking, and no free text. Three independent
// line-item controls each resolve to one fixed sentence fragment, a grade is
// derived from the sum of the three, and a closing verdict paragraph is
// reassembled from that grade + price + flag count every time a control
// changes — the deliberate difference from this catalog's conversational
// (chat) and redline/track-changes (diff) precedents: there is no dialogue
// and nothing is struck through or inserted as an edit, only whole sentences
// swapped in wholesale per line item, document-report style.

export type WearId = "pristine" | "light" | "visible";

export interface WearOption {
  id: WearId;
  label: string;
  points: number; // 3 = pristine, 2 = light wear, 1 = visible wear
}

export const WEAR_OPTIONS: WearOption[] = [
  { id: "pristine", label: "Pristine", points: 3 },
  { id: "light", label: "Light wear", points: 2 },
  { id: "visible", label: "Visible wear", points: 1 },
];

export type CategoryId = "optics" | "body" | "kit";

export interface Category {
  id: CategoryId;
  index: string; // display index, "01" / "02" / "03"
  title: string;
  deductions: Record<WearId, number>;
  sentence: Record<WearId, string>;
}

export const CATEGORIES: Category[] = [
  {
    id: "optics",
    index: "01",
    title: "Optics & sensor",
    deductions: { pristine: 0, light: 60, visible: 160 },
    sentence: {
      pristine:
        "Sensor and every glass element inspected clean under raking light — no dust, fungus, or coating haze.",
      light:
        "A few dust specks on the rear element under magnification, with no measurable effect on images at any aperture tested.",
      visible:
        "Visible coating haze on the front element plus two small barrel scuffs — priced in, and a service quote is worth getting before resale.",
    },
  },
  {
    id: "body",
    index: "02",
    title: "Shutter & body",
    deductions: { pristine: 0, light: 40, visible: 120 },
    sentence: {
      pristine:
        "Shutter count is low for this model year and every body edge is free of brassing or impact marks.",
      light:
        "Light polish on the grip from normal handling; shutter count is mid-range but comfortably within rated life.",
      visible:
        "Noticeable brassing at the hand-grip corner and a hairline scuff along the hot-shoe rail — mechanically sound, cosmetically marked.",
    },
  },
  {
    id: "kit",
    index: "03",
    title: "Included kit",
    deductions: { pristine: 0, light: 30, visible: 90 },
    sentence: {
      pristine: "Original box, both batteries, charger, and lens hood are present and undamaged.",
      light:
        "Battery and charger are present; the original box and hood are missing, typical for a two-year-old kit.",
      visible:
        "Only the body and one battery ship — no charger, hood, or box. Buyer should budget for replacements.",
    },
  },
];

export type InspectionState = Record<CategoryId, WearId>;

export const DEFAULT_STATE: InspectionState = {
  optics: "light",
  body: "pristine",
  kit: "visible",
};

export const RETAIL_NEW = 2499;
const BASE_USED_ASK = 1850;
const PRICE_FLOOR = 900;
const MATCH_BASE = 97;
const MATCH_FLOOR = 70;

const MATCH_PENALTY: Record<WearId, number> = { pristine: 0, light: 3, visible: 7 };

export function pointsOf(wear: WearId): number {
  return WEAR_OPTIONS.find((w) => w.id === wear)?.points ?? 0;
}

/** Sum of the three category scores — 9 is a flawless kit, 3 is the worst possible. */
export function sumPoints(state: InspectionState): number {
  return CATEGORIES.reduce((total, c) => total + pointsOf(state[c.id]), 0);
}

export function gradeOf(state: InspectionState): { grade: "A" | "B" | "C"; gradeLabel: string } {
  const sum = sumPoints(state);
  if (sum >= 8) return { grade: "A", gradeLabel: "Excellent" };
  if (sum >= 6) return { grade: "B", gradeLabel: "Good" };
  return { grade: "C", gradeLabel: "Fair" };
}

export function totalDeduction(state: InspectionState): number {
  return CATEGORIES.reduce((total, c) => total + c.deductions[state[c.id]], 0);
}

/** The AI-verified listing price — a pure function of the three wear selections. */
export function priceOf(state: InspectionState): number {
  return Math.max(PRICE_FLOOR, BASE_USED_ASK - totalDeduction(state));
}

/** Discount versus retail-new, computed from the same price every caller reads. */
export function discountPctOf(price: number): number {
  return Math.round(((RETAIL_NEW - price) / RETAIL_NEW) * 100);
}

export function matchPercentOf(state: InspectionState): number {
  const penalty = CATEGORIES.reduce((total, c) => total + MATCH_PENALTY[state[c.id]], 0);
  return Math.max(MATCH_FLOOR, MATCH_BASE - penalty);
}

export function flaggedCategories(state: InspectionState): Category[] {
  return CATEGORIES.filter((c) => state[c.id] !== "pristine");
}

/** Assembles the memo's closing verdict paragraph fresh from state every
 * time a control changes — template fragments only, never a hand-typed
 * sentence sitting apart from the numbers it quotes. */
export function verdictParagraph(state: InspectionState): string {
  const { grade, gradeLabel } = gradeOf(state);
  const price = priceOf(state);
  const discount = discountPctOf(price);
  const match = matchPercentOf(state);
  const flagged = flaggedCategories(state);

  const flagSentence =
    flagged.length === 0
      ? "No line item was flagged for wear in this inspection."
      : flagged.length === 1
        ? `One line item — ${flagged[0].title.toLowerCase()} — was flagged for wear and priced in above.`
        : `${flagged.length} line items were flagged for wear — ${flagged
            .map((c) => c.title.toLowerCase())
            .join(", ")} — each priced in above.`;

  return `At Grade ${grade} (${gradeLabel}), repick lists this kit at $${price}, ${discount}% under its $${RETAIL_NEW} retail price, matched to ${match}% of buyers actively searching this model. ${flagSentence}`;
}

/** Short, single-line version of the verdict used on the hero's own listing
 * card — same inputs, same functions, just a terser template so it fits a
 * compact card above the fold. */
export function heroSnippet(state: InspectionState): string {
  const price = priceOf(state);
  const flagged = flaggedCategories(state).length;
  return flagged === 0
    ? `Flawless inspection — lists at $${price}.`
    : `${flagged} item${flagged === 1 ? "" : "s"} flagged, priced in — lists at $${price}.`;
}
