import type { Attribute, EntityId, WeightProfile } from "../data";

/** Weighted overall score for one entity under one weighting profile. Pure, deterministic. */
export function computeWeightedScore(
  entityId: EntityId,
  attributes: Attribute[],
  profile: WeightProfile,
): number {
  const raw = attributes.reduce((sum, attribute) => {
    const weight = profile.weights[attribute.id] ?? 0;
    return sum + attribute.scores[entityId] * weight;
  }, 0);
  return raw;
}

export interface RankedEntity {
  entityId: EntityId;
  score: number;
  rank: number;
}

export function rankEntities(
  entityIds: EntityId[],
  attributes: Attribute[],
  profile: WeightProfile,
): RankedEntity[] {
  const scored = entityIds.map((entityId) => ({
    entityId,
    score: computeWeightedScore(entityId, attributes, profile),
  }));
  scored.sort((a, b) => b.score - a.score);
  return scored.map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export type StatusTone = "recommended" | "strongFit" | "needsReview";

export function statusForRank(rank: number, total: number): StatusTone {
  if (rank === 1) return "recommended";
  if (rank === total) return "needsReview";
  return "strongFit";
}

export const STATUS_LABEL: Record<StatusTone, string> = {
  recommended: "Recommended",
  strongFit: "Strong fit",
  needsReview: "Needs review",
};

/** The attribute where an entity scores highest, across the full attribute
 * set (not the currently-filtered subset) — a fixed fact about the vendor,
 * independent of the category filter that only controls what the chart and
 * table display. */
export function strongestAttributeFor(
  entityId: EntityId,
  attributes: Attribute[],
): { label: string; value: number } {
  let best = attributes[0];
  for (const attribute of attributes) {
    if (attribute.scores[entityId] > best.scores[entityId]) {
      best = attribute;
    }
  }
  return { label: best.label, value: best.scores[entityId] };
}
