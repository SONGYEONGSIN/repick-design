// Rareform — persona-driven reasoning reweight.
//
// The six axes below are the only vocabulary a "why this matched" tag is ever built from.
// Nothing here is drawn at random and nothing depends on the clock: every number is a fixed
// property of a listing, and every persona is a fixed weight vector. Switching persona changes
// which weight vector multiplies the same six listing scores — the cards, prices and listings
// never change, only which axes float to the top.

export type Axis =
  | "condition"
  | "returns"
  | "rarity"
  | "provenance"
  | "margin"
  | "turnover";

export const AXIS_ORDER: Axis[] = [
  "condition",
  "returns",
  "rarity",
  "provenance",
  "margin",
  "turnover",
];

export type PersonaId = "first-drop" | "collector" | "reseller";

export interface Persona {
  id: PersonaId;
  label: string;
  description: string;
}

export const PERSONAS: Persona[] = [
  {
    id: "first-drop",
    label: "First drop",
    description: "Buying graded resale for the first time",
  },
  {
    id: "collector",
    label: "Collector",
    description: "Building out a long-term rotation",
  },
  {
    id: "reseller",
    label: "Reseller",
    description: "Buying to relist for a margin",
  },
];

/** Relative emphasis per axis, per persona. Not normalized to sum to 1 — only the ordering
 *  between axes matters, since every axis is multiplied against the same listing scores. */
const PERSONA_WEIGHTS: Record<PersonaId, Record<Axis, number>> = {
  "first-drop": {
    condition: 3.2,
    returns: 3.0,
    rarity: 0.5,
    provenance: 1.0,
    margin: 0.3,
    turnover: 0.3,
  },
  collector: {
    condition: 1.0,
    returns: 0.3,
    rarity: 3.0,
    provenance: 3.1,
    margin: 0.3,
    turnover: 0.5,
  },
  reseller: {
    condition: 0.5,
    returns: 0.3,
    rarity: 0.5,
    provenance: 0.5,
    margin: 3.2,
    turnover: 3.0,
  },
};

export interface ListingMetrics {
  /** Grading-floor condition score out of 10. */
  conditionOutOf10: number;
  /** Days the buyer has to return the pair. */
  returnDays: number;
  /** Lower is rarer — "top N% of this release". */
  rarityPercentile: number;
  /** Chain-of-custody steps verified, out of 5. */
  provenanceStepsVerified: number;
  /** Resale margin vs. original retail, in percent. */
  marginPct: number;
  /** Average days a pair like this takes to resell once relisted. */
  turnoverDays: number;
}

export interface Listing {
  id: string;
  name: string;
  colorway: string;
  resalePrice: string;
  metrics: ListingMetrics;
}

export const LISTINGS: Listing[] = [
  {
    id: "drift-two",
    name: "Drift Two",
    colorway: "Ash Rose",
    resalePrice: "$214",
    metrics: {
      conditionOutOf10: 9.6,
      returnDays: 21,
      rarityPercentile: 4,
      provenanceStepsVerified: 5,
      marginPct: 22,
      turnoverDays: 9,
    },
  },
  {
    id: "vantage-low",
    name: "Vantage Low '94",
    colorway: "Slate",
    resalePrice: "$168",
    metrics: {
      conditionOutOf10: 8.8,
      returnDays: 14,
      rarityPercentile: 35,
      provenanceStepsVerified: 4,
      marginPct: 31,
      turnoverDays: 5,
    },
  },
  {
    id: "fieldrunner-se",
    name: "Fieldrunner SE",
    colorway: "Clay",
    resalePrice: "$191",
    metrics: {
      conditionOutOf10: 9.2,
      returnDays: 30,
      rarityPercentile: 18,
      provenanceStepsVerified: 5,
      marginPct: 15,
      turnoverDays: 14,
    },
  },
  {
    id: "halcyon-mid",
    name: "Halcyon Mid",
    colorway: "Bone",
    resalePrice: "$142",
    metrics: {
      conditionOutOf10: 8.4,
      returnDays: 14,
      rarityPercentile: 52,
      provenanceStepsVerified: 3,
      marginPct: 38,
      turnoverDays: 4,
    },
  },
];

/** Turns raw listing fields into one comparable 0–100 score per axis. Every formula is a plain
 *  clamp or ratio against a fixed cap — no step here depends on anything but the listing itself. */
export function axisScores(m: ListingMetrics): Record<Axis, number> {
  const clamp = (n: number) => Math.max(0, Math.min(100, n));
  return {
    condition: clamp(m.conditionOutOf10 * 10),
    returns: clamp((m.returnDays / 30) * 100),
    rarity: clamp(100 - m.rarityPercentile),
    provenance: clamp((m.provenanceStepsVerified / 5) * 100),
    margin: clamp((m.marginPct / 40) * 100),
    turnover: clamp(((20 - m.turnoverDays) / 20) * 100),
  };
}

/** The one function the whole device runs on: weight-by-persona × score-by-listing, for every
 *  axis, re-sorted. Ties break on a fixed axis priority so the order never jitters. */
export function rankAxesForPersona(personaId: PersonaId, listing: Listing): Axis[] {
  const scores = axisScores(listing.metrics);
  const weights = PERSONA_WEIGHTS[personaId];
  return [...AXIS_ORDER]
    .map((axis, priority) => ({ axis, priority, weighted: weights[axis] * scores[axis] }))
    .sort((a, b) => b.weighted - a.weighted || a.priority - b.priority)
    .map((entry) => entry.axis);
}

/** The single axis a persona's own weight vector leans on hardest — drives the persistent
 *  readout and the closing CTA line. Derived from the same weight table, not a separate guess. */
export function primaryAxisForPersona(personaId: PersonaId): Axis {
  const weights = PERSONA_WEIGHTS[personaId];
  return AXIS_ORDER.reduce((best, axis) =>
    weights[axis] > weights[best] ? axis : best,
  );
}

export function tagForAxis(axis: Axis, m: ListingMetrics): string {
  switch (axis) {
    case "condition":
      return `Condition ${m.conditionOutOf10.toFixed(1)}/10 at grading`;
    case "returns":
      return `${m.returnDays}-day return window`;
    case "rarity":
      return `Rare colorway — top ${m.rarityPercentile}% of the release`;
    case "provenance":
      return m.provenanceStepsVerified >= 5
        ? "Full 5-step provenance chain"
        : `${m.provenanceStepsVerified}/5 provenance steps verified`;
    case "margin":
      return `+${m.marginPct}% resale margin vs. retail`;
    case "turnover":
      return `Resells in ~${m.turnoverDays} days on average`;
  }
}

export const AXIS_READOUT: Record<Axis, string> = {
  condition: "condition confidence",
  returns: "return protection",
  rarity: "colorway rarity",
  provenance: "verified provenance",
  margin: "resale margin",
  turnover: "turnover speed",
};

export const AXIS_CTA_COPY: Record<Axis, string> = {
  condition: "how clean a pair graded before it was ever listed",
  returns: "how long you're covered if a grade feels off",
  rarity: "how rare the colorway actually is against its release",
  provenance: "how completely its chain of custody is verified",
  margin: "how much room is left between cost and resale",
  turnover: "how fast a pair like it tends to move once relisted",
};
