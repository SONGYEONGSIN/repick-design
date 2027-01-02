// All comparison math lives here, as pure functions of a finite, deterministic control state
// (PairId). Nothing here reads Math.random(), Date.now() or new Date() — every number the page
// shows is either a fixed listing fact or derived from one of the three PRICE entries below.

export type ColumnKey = "seller" | "ai" | "market";
export type PairId = "integrity" | "value" | "exposure";
export type RowStatus = "flagged" | "match" | "improved" | "na";

export const LISTING = {
  name: "Omega Seamaster Diver 300M",
  reference: "Ref. 210.30.42.20.01.001",
  brand: "Omega",
  category: "Watch",
  photoId: "1524805444758-089113d48a6d",
  imageAlt: "Stainless steel dive watch with a blue dial on a dark surface",
  matchPercent: 96,
  retailPrice: 5400,
};

/** The one number three different people would give you for this same watch. Every dollar figure
 * shown anywhere on the page traces back to one of these three — never a separately typed-in
 * number. */
export const PRICE: Record<ColumnKey, number> = {
  seller: 3600, // what the seller typed into the listing form
  ai: 3150, // repick's AI-recommended price after verification
  market: 3210, // 90-day sold average for this exact reference on repick
};

export const COLUMN_LABEL: Record<ColumnKey, string> = {
  seller: "Seller's claim",
  ai: "AI-verified",
  market: "Market (90-day avg.)",
};

export const PAIRS: Record<
  PairId,
  { left: ColumnKey; right: ColumnKey; label: string; shortLabel: string; description: string }
> = {
  integrity: {
    left: "seller",
    right: "ai",
    label: "Integrity check",
    shortLabel: "Seller vs. AI",
    description: "What the seller listed, next to what AI actually verified on the item.",
  },
  value: {
    left: "ai",
    right: "market",
    label: "Value check",
    shortLabel: "AI vs. market",
    description: "The AI-verified listing, next to 90 days of real sales for this reference.",
  },
  exposure: {
    left: "seller",
    right: "market",
    label: "Unverified exposure",
    shortLabel: "Seller vs. market",
    description: "What a buyer sees if they trust the seller's word and skip verification.",
  },
};

export const PAIR_ORDER: PairId[] = ["integrity", "value", "exposure"];

export interface DiffRow {
  id: string;
  label: string;
  values: Record<ColumnKey, string>;
  /** Editorial judgment of how each pair's two columns relate on this row — this is what the
   * toggle actually changes: which cells light up as a discrepancy. */
  statusByPair: Record<PairId, RowStatus>;
}

export const ROWS: DiffRow[] = [
  {
    id: "condition",
    label: "Condition grade",
    values: {
      seller: "“Excellent, barely worn”",
      ai: "B+ · Very Good — light bezel swirl, original finish intact",
      market: "B+ average for an 8-year-old 300M",
    },
    statusByPair: { integrity: "flagged", value: "match", exposure: "flagged" },
  },
  {
    id: "price",
    label: "Asking price",
    values: { seller: "$3,600", ai: "$3,150", market: "$3,210" },
    statusByPair: { integrity: "flagged", value: "improved", exposure: "flagged" },
  },
  {
    id: "accessories",
    label: "Box & papers",
    values: {
      seller: "Full set: box, card, two extra links",
      ai: "Box + card confirmed; two bracelet links missing",
      market: "Full set typical for this grade",
    },
    statusByPair: { integrity: "flagged", value: "flagged", exposure: "match" },
  },
  {
    id: "authenticity",
    label: "Authenticity",
    values: {
      seller: "“Bought from an authorized dealer, 2019”",
      ai: "Case-back serial cross-checked against manufacturer archive",
      market: "—",
    },
    statusByPair: { integrity: "flagged", value: "na", exposure: "na" },
  },
  {
    id: "flaws",
    label: "Disclosed flaws",
    values: {
      seller: "None reported",
      ai: "Bezel insert swirl marks, faint clasp scratch",
      market: "1.4 flaws avg. per comparable listing",
    },
    statusByPair: { integrity: "flagged", value: "flagged", exposure: "flagged" },
  },
];

export function rowsForPair(pair: PairId) {
  const { left, right } = PAIRS[pair];
  return ROWS.map((row) => ({
    id: row.id,
    label: row.label,
    leftValue: row.values[left],
    rightValue: row.values[right],
    status: row.statusByPair[pair],
  }));
}

export function flaggedCount(pair: PairId): number {
  return ROWS.filter((r) => r.statusByPair[pair] === "flagged").length;
}

export function applicableCount(pair: PairId): number {
  return ROWS.filter((r) => r.statusByPair[pair] !== "na").length;
}

/** Signed seller-vs-... style delta, always left-minus-right for the pair's own two columns —
 * the one number that changes sign and magnitude with the toggle, and nothing else computes it. */
export function priceDelta(pair: PairId): number {
  const { left, right } = PAIRS[pair];
  return PRICE[left] - PRICE[right];
}

export function formatUsd(n: number): string {
  return `$${Math.abs(Math.round(n)).toLocaleString("en-US")}`;
}

/** The long-form proof sentence used in the value section and (trimmed) in the closing CTA.
 * Built entirely from priceDelta/flaggedCount/applicableCount above — never a hand-typed number
 * living apart from the control state. */
export function headlineFor(pair: PairId): string {
  const delta = priceDelta(pair);
  const amount = formatUsd(delta);
  const flagged = flaggedCount(pair);
  const applicable = applicableCount(pair);

  if (pair === "integrity") {
    return `AI verification found a ${amount} gap between the seller's asking price and the verified item — ${flagged} of ${applicable} listed details didn't hold up.`;
  }
  if (pair === "value") {
    return delta <= 0
      ? `This AI-verified listing sits ${amount} under the 90-day market average, with ${flagged} of ${applicable} details still worth a second look.`
      : `This AI-verified listing sits ${amount} over the 90-day market average, with ${flagged} of ${applicable} details still worth a second look.`;
  }
  return `Skip verification and a buyer is exposed to a ${amount} gap against real market data — and ${flagged} of ${applicable} red flags would still look clean.`;
}

/** Shorter echo used in tight spaces (hero stat line, closing CTA headline). */
export function compactStatFor(pair: PairId): { value: string; caption: string } {
  const delta = priceDelta(pair);
  const amount = formatUsd(delta);
  const flagged = flaggedCount(pair);
  if (pair === "integrity") {
    return { value: amount, caption: `discrepancy AI caught, ${flagged} details flagged` };
  }
  if (pair === "value") {
    return {
      value: amount,
      caption: delta <= 0 ? "under market, AI-verified" : "over market, AI-verified",
    };
  }
  return { value: amount, caption: `buyer exposure with no verification` };
}

export function discountPercent(): number {
  return Math.round(((LISTING.retailPrice - PRICE.ai) / LISTING.retailPrice) * 100);
}

export interface PreviewCard {
  id: string;
  name: string;
  category: "Watches" | "Cameras" | "Bags";
  photoId: string;
  imageAlt: string;
  matchPercent: number;
  conditionGrade: string;
  conditionLabel: string;
  verification: "verified" | "pending";
  retailPrice: number;
  listedPrice: number;
  aiTag: string;
}

export const PREVIEW_CARDS: PreviewCard[] = [
  {
    id: "seamaster",
    name: "Omega Seamaster Diver 300M",
    category: "Watches",
    photoId: "1524805444758-089113d48a6d",
    imageAlt: "Stainless steel dive watch with a blue dial",
    matchPercent: 96,
    conditionGrade: "B+",
    conditionLabel: "Very Good",
    verification: "verified",
    retailPrice: 5400,
    listedPrice: 3150,
    aiTag: "Serial cross-checked; two flaws disclosed up front",
  },
  {
    id: "leica-q2",
    name: "Leica Q2, Black",
    category: "Cameras",
    photoId: "1543076447-215ad9ba6923",
    imageAlt: "Black compact camera with a fixed lens on a neutral background",
    matchPercent: 91,
    conditionGrade: "A-",
    conditionLabel: "Excellent",
    verification: "verified",
    retailPrice: 4995,
    listedPrice: 3390,
    aiTag: "Shutter count confirmed under 4,000 actuations",
  },
  {
    id: "ysl-tote",
    name: "Saint Laurent Sac de Jour, Tote",
    category: "Bags",
    photoId: "1548036328-c9fa89d128fa",
    imageAlt: "Structured leather tote bag in dark brown",
    matchPercent: 88,
    conditionGrade: "B",
    conditionLabel: "Good",
    verification: "pending",
    retailPrice: 2690,
    listedPrice: 1340,
    aiTag: "Hardware + stitching review in progress",
  },
];

export function previewDiscountPercent(card: PreviewCard): number {
  return Math.round(((card.retailPrice - card.listedPrice) / card.retailPrice) * 100);
}

export const PREVIEW_FILTERS: { id: "all" | PreviewCard["category"]; label: string }[] = [
  { id: "all", label: "All categories" },
  { id: "Watches", label: "Watches" },
  { id: "Cameras", label: "Cameras" },
  { id: "Bags", label: "Bags" },
];
