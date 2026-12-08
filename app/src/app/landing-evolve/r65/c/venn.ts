// venn.ts — real circle-intersection geometry for the two-group overlap diagram.
//
// Nothing here is randomized or time-based. Every number is derived, deterministically, from the
// three live counts (unique-to-you, overlap, unique-to-the-other-group) that `data.ts` computes
// from the visitor's two chip selections against the fixed listing pool.
//
// The approach: instead of hand-placing two circles and faking an overlap, we solve for the real
// distance between their centers so that the GEOMETRIC intersection-over-union of the two drawn
// circles matches the real intersection-over-union (Jaccard index) of the two listing sets. The
// visible overlap region is then rendered as an actual SVG clip of circle A by circle B — so the
// painted lens shape *is* the true geometric intersection of the two circles we placed, not a
// separately-drawn approximation.

export type VennLayout = {
  width: number;
  height: number;
  rA: number;
  rB: number;
  cxA: number;
  cyA: number;
  cxB: number;
  cyB: number;
  /** Horizontal distance between the two circle centers. */
  d: number;
};

/** Radius for a circle representing `count` matched listings. Area grows with sqrt(count), so
 *  doubling the match count does not double the radius — it keeps the diagram from either
 *  flattening at low counts or blowing out the canvas at high ones. A floor keeps a "0 matches"
 *  circle visibly present rather than vanishing. */
export function radiusForCount(count: number): number {
  const R_MIN = 30;
  const K = 13;
  return R_MIN + K * Math.sqrt(Math.max(0, count));
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function circleArea(r: number): number {
  return Math.PI * r * r;
}

/** Exact area of the lens formed by two circles of radius rA, rB with centers `d` apart. */
function lensArea(d: number, rA: number, rB: number): number {
  if (d <= 0) return circleArea(Math.min(rA, rB));
  if (d >= rA + rB) return 0;
  if (d <= Math.abs(rA - rB)) return circleArea(Math.min(rA, rB));

  const alpha = Math.acos(clamp((d * d + rA * rA - rB * rB) / (2 * d * rA), -1, 1));
  const beta = Math.acos(clamp((d * d + rB * rB - rA * rA) / (2 * d * rB), -1, 1));
  const triangleTerm = 0.5 * Math.sqrt(Math.max(0, (-d + rA + rB) * (d + rA - rB) * (d - rA + rB) * (d + rA + rB)));

  return rA * rA * alpha + rB * rB * beta - triangleTerm;
}

/** Geometric Jaccard index of the two drawn circles: lens area over union area. Strictly
 *  decreasing in `d` — more separation always means less (or equal) overlap — which is what
 *  makes the bisection below well-defined. */
function geometricJaccard(d: number, rA: number, rB: number): number {
  const lens = lensArea(d, rA, rB);
  const union = circleArea(rA) + circleArea(rB) - lens;
  if (union <= 0) return 0;
  return lens / union;
}

/** Finds, by bisection, the center distance `d` whose geometric Jaccard index matches
 *  `targetJaccard` as closely as the two radii allow. When radii differ a lot, full containment
 *  (d = |rA - rB|) still can't reach a Jaccard of 1 — the target is clamped to what's
 *  geometrically achievable rather than silently producing a wrong shape. */
function solveDistanceForJaccard(rA: number, rB: number, targetJaccard: number): number {
  const dMin = Math.abs(rA - rB) + 0.01;
  const dMax = rA + rB - 0.01;
  if (dMax <= dMin) return (rA + rB) / 2;

  const maxAchievable = geometricJaccard(dMin, rA, rB);
  const target = clamp(targetJaccard, 0, maxAchievable);

  let lo = dMin;
  let hi = dMax;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (geometricJaccard(mid, rA, rB) > target) {
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return (lo + hi) / 2;
}

/**
 * Builds a horizontal (side-by-side) layout for the two circles from the three live counts.
 *
 * Horizontal, not stacked, is a deliberate choice for THIS page: the hero collapses to a single
 * full-width column on mobile (per the standard hero convention), so the diagram already gets the
 * full viewport width to work with there — width was never the tight dimension. Height is, because
 * the whole point of the hero-fold rule is keeping the product-proof card on screen without
 * scrolling. A side-by-side pair of circles is exactly half as tall as a stacked pair at the same
 * area, so it is the compacter choice for the dimension that actually matters here. See the
 * concept file for the fuller reasoning.
 */
export function buildVennLayout(countA: number, countB: number, overlapCount: number): VennLayout {
  const rA = radiusForCount(countA);
  const rB = radiusForCount(countB);

  const unionCount = Math.max(0, countA + countB - overlapCount);
  const targetJaccard = unionCount > 0 ? overlapCount / unionCount : 0;

  // Zero real overlap draws as circles that just touch, not a hairline sliver of false overlap:
  // `solveDistanceForJaccard` targets d just inside rA+rB even for a target of 0, which would
  // otherwise paint a thin (and misleading) lens.
  const d = overlapCount === 0 ? rA + rB : solveDistanceForJaccard(rA, rB, targetJaccard);

  const pad = 18;
  const cxA = pad + rA;
  const cxB = cxA + d;
  const width = cxB + rB + pad;
  const height = Math.max(rA, rB) * 2 + pad * 2;
  const cyA = height / 2;
  const cyB = height / 2;

  return { width, height, rA, rB, cxA, cyA, cxB, cyB, d };
}
