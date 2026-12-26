// Pure functions only — no state, no randomness, no dates. Every number shown on this page (the
// trust score, which listings count as "protected", the closing CTA's counts) is derived by
// calling these from the current revealed-checkpoint set, never hand-copied.

import { CHECKPOINTS, POINTS_PER_CHECK, PRODUCTS, type CheckpointId, type Product } from "./data";

export function trustScore(revealed: ReadonlySet<CheckpointId>): number {
  return revealed.size * POINTS_PER_CHECK;
}

export function isQualified(product: Product, score: number): boolean {
  return score >= product.unlockScore;
}

export function qualifiedCount(products: Product[], score: number): number {
  return products.filter((p) => isQualified(p, score)).length;
}

export function checksRemainingFor(product: Product, score: number): number {
  return Math.max(0, Math.round((product.unlockScore - score) / POINTS_PER_CHECK));
}

export function formatUsd(n: number): string {
  return `$${n.toLocaleString("en-US")}`;
}

export function discountPct(product: Product): number {
  return Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100);
}

export interface ScoreTier {
  label: string;
  description: string;
}

export function scoreTier(score: number): ScoreTier {
  if (score <= 0) {
    return { label: "Not yet verified", description: "Open a check below to start building your trust score." };
  }
  if (score < 60) {
    return { label: "Partially verified", description: "A few checks open — keep going to unlock more listings." };
  }
  if (score < 100) {
    return { label: "Mostly verified", description: "Almost every check is open. One or two left." };
  }
  return { label: "Fully verified", description: "Every check is open — every listing below is protected." };
}

export const TOTAL_CHECKS = CHECKPOINTS.length;
export const TOTAL_PRODUCTS = PRODUCTS.length;
