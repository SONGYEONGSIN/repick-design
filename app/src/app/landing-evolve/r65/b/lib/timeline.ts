// Pure, deterministic fulfillment-timeline model for repick's resale pipeline.
// No Math.random / Date.now / new Date anywhere: "today" is a fixed fixture (Dec 8),
// and every downstream figure — stage hours, total ETA, price — is plain arithmetic on
// that fixture plus the two live controls (urgency 0-100, insured on/off).

export const BASE_PRICE = 148; // fixture: this item's settled resale price, USD
export const TODAY_DAY_OF_MONTH = 8; // fixture "today" — Dec 8. Never read from a real clock.

export type StageKey = "inspect" | "protect" | "pack" | "ship" | "deliver";

interface StageSpec {
  key: StageKey;
  label: string;
  baseHours: number; // duration at urgency = 0 ("Standard")
  rushHours: number; // duration at urgency = 100 ("Rush")
}

const INSPECT: StageSpec = { key: "inspect", label: "Inspect", baseHours: 18, rushHours: 4 };
const PACK: StageSpec = { key: "pack", label: "Pack", baseHours: 10, rushHours: 3 };
const SHIP: StageSpec = { key: "ship", label: "Ship", baseHours: 46, rushHours: 11 };
const DELIVER: StageSpec = { key: "deliver", label: "Deliver", baseHours: 14, rushHours: 4 };

// Insured shipping inserts a real extra stage rather than a cosmetic label: reinforced
// packaging plus a signed condition affidavit. Its 6h is fixed — urgency compresses
// inspection/transit, not paperwork, so it never interpolates toward rushHours.
const PROTECT: StageSpec = { key: "protect", label: "Protect", baseHours: 6, rushHours: 6 };

export const RUSH_FEE_MAX = 42; // USD, charged in full at urgency = 100
export const INSURANCE_FEE = 9; // USD flat, applied whenever insured = true

export interface ComputedStage {
  key: StageKey;
  label: string;
  hours: number;
}

export interface TimelineResult {
  stages: ComputedStage[];
  totalHours: number;
  totalDays: number;
  arrivalRelative: string; // "tomorrow" | "in 3 days" | ...
  arrivalDate: string; // "Dec 11"
  rushFee: number;
  insuranceFee: number;
  price: number;
  tierLabel: string; // Standard / Priority / Express / Rush
}

function stageHours(spec: StageSpec, t: number): number {
  return Math.round(spec.baseHours - t * (spec.baseHours - spec.rushHours));
}

export function urgencyTier(urgency: number): string {
  if (urgency < 30) return "Standard";
  if (urgency < 60) return "Priority";
  if (urgency < 85) return "Express";
  return "Rush";
}

export function computeTimeline(urgency: number, insured: boolean): TimelineResult {
  const clamped = Math.min(100, Math.max(0, urgency));
  const t = clamped / 100;

  const order: StageSpec[] = insured
    ? [INSPECT, PROTECT, PACK, SHIP, DELIVER]
    : [INSPECT, PACK, SHIP, DELIVER];

  const stages: ComputedStage[] = order.map((spec) => ({
    key: spec.key,
    label: spec.label,
    hours: stageHours(spec, t),
  }));

  const totalHours = stages.reduce((sum, s) => sum + s.hours, 0);
  const totalDays = Math.max(1, Math.ceil(totalHours / 24));

  const arrivalRelative = totalDays === 1 ? "tomorrow" : `in ${totalDays} days`;
  const arrivalDate = `Dec ${TODAY_DAY_OF_MONTH + totalDays}`;

  const rushFee = Math.round(t * RUSH_FEE_MAX);
  const insuranceFee = insured ? INSURANCE_FEE : 0;
  const price = BASE_PRICE + rushFee + insuranceFee;

  return {
    stages,
    totalHours,
    totalDays,
    arrivalRelative,
    arrivalDate,
    rushFee,
    insuranceFee,
    price,
    tierLabel: urgencyTier(clamped),
  };
}
