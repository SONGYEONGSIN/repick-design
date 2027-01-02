// venn-geometry.ts — real 3-circle Venn geometry + a deterministic dot-placement algorithm.
//
// This is deliberately a DIFFERENT mechanism from the only other Venn diagram already in this
// catalog (landing-evolve/r65/c/venn.ts + VennDiagram.tsx), found via a dedicated grep before any
// of this file was written:
//   - r65/c draws exactly TWO circles whose center distance is solved by bisection so the drawn
//     circles' geometric Jaccard index (lens-area / union-area) matches a live two-set comparison
//     of arbitrary multi-facet tag selections — the circles are aggregate blobs sized by count,
//     and the "real geometry" claim is about circle SIZE/DISTANCE matching an area ratio.
//   - This file draws three FIXED, equal-radius circles in a static symmetric layout (no size or
//     distance solving at all) and instead proves its geometry a different way: by making every
//     individual listing's DOT POSITION the output of a real point-in-circle membership test
//     against the same three fixed circles used to draw the regions, via a deterministic grid
//     search + a fixed offset lattice for packing multiple dots into one region. Nothing here is
//     randomized, and nothing is a solved aggregate shape — every dot is a real, independently
//     verified point.

export type FilterKey = "verified" | "fairPrice" | "ships48h";

export const FILTER_KEYS: readonly FilterKey[] = ["verified", "fairPrice", "ships48h"];

type CircleDef = { key: FilterKey; cx: number; cy: number; r: number };

export const VIEW_W = 320;
export const VIEW_H = 290;

// Equilateral-triangle centers (side length 100, circumradius 57.74, rounded to 2 decimals),
// equal radius 90 — a classic symmetric 3-circle Venn layout with a real, non-empty triple
// overlap (distance from the triangle's centroid to each vertex, 57.74, is well inside r=90).
export const CIRCLES: readonly CircleDef[] = [
  { key: "verified", cx: 160, cy: 97.26, r: 90 },
  { key: "ships48h", cx: 210, cy: 183.87, r: 90 },
  { key: "fairPrice", cx: 110, cy: 183.87, r: 90 },
];

function inCircle(x: number, y: number, c: CircleDef): boolean {
  const dx = x - c.cx;
  const dy = y - c.cy;
  return dx * dx + dy * dy <= c.r * c.r;
}

export type Membership = Record<FilterKey, boolean>;

export function membershipAt(x: number, y: number): Membership {
  const m = {} as Membership;
  for (const c of CIRCLES) m[c.key] = inCircle(x, y, c);
  return m;
}

export function regionCode(m: Membership): string {
  return FILTER_KEYS.map((k) => (m[k] ? "1" : "0")).join("");
}

export function regionCodeOfListing(listing: Record<FilterKey, boolean>): string {
  return FILTER_KEYS.map((k) => (listing[k] ? "1" : "0")).join("");
}

export const ALL_REGION_CODES: readonly string[] = [
  "000",
  "100",
  "010",
  "001",
  "110",
  "101",
  "011",
  "111",
];

/**
 * Deterministic grid search: the only way to trust that a dot sits inside the CORRECT geometric
 * region is to test real candidate points against the real circle equations above — never a
 * hand-picked coordinate. Step 2 over the whole viewBox (~23k samples) is cheap and lands well
 * inside even the narrowest lens this layout produces. The returned anchor is the sampled point
 * closest to the mean of all matching samples — guaranteed correct because it IS one of the
 * samples that passed the test, not an average that could fall outside a concave region.
 */
function findRegionAnchor(code: string): { x: number; y: number } {
  const STEP = 2;
  const points: { x: number; y: number }[] = [];
  let sumX = 0;
  let sumY = 0;

  for (let x = 0; x <= VIEW_W; x += STEP) {
    for (let y = 0; y <= VIEW_H; y += STEP) {
      if (regionCode(membershipAt(x, y)) === code) {
        points.push({ x, y });
        sumX += x;
        sumY += y;
      }
    }
  }

  if (points.length === 0) {
    // Not reachable at this R/d ratio — fails safe rather than throwing.
    return { x: VIEW_W / 2, y: VIEW_H / 2 };
  }

  const meanX = sumX / points.length;
  const meanY = sumY / points.length;
  let best = points[0];
  let bestDist = Infinity;
  for (const p of points) {
    const d = (p.x - meanX) ** 2 + (p.y - meanY) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = p;
    }
  }
  return best;
}

const REGION_ANCHORS: Record<string, { x: number; y: number }> = Object.fromEntries(
  ALL_REGION_CODES.map((code) => [code, findRegionAnchor(code)])
);

// Fixed, deterministic lattice of candidate offsets around a region's anchor, nearest first. Used
// to pack more than one dot into the same region without ever guessing: each candidate is
// re-validated against the real circle equations (and against the other dots already placed in
// that region) before it is accepted — see placeListings below.
const OFFSET_LATTICE: readonly { dx: number; dy: number }[] = [
  { dx: 0, dy: 0 },
  { dx: 11, dy: 0 },
  { dx: -11, dy: 0 },
  { dx: 0, dy: 11 },
  { dx: 0, dy: -11 },
  { dx: 8, dy: 8 },
  { dx: -8, dy: 8 },
  { dx: 8, dy: -8 },
  { dx: -8, dy: -8 },
  { dx: 20, dy: 0 },
  { dx: -20, dy: 0 },
  { dx: 0, dy: 20 },
  { dx: 0, dy: -20 },
  { dx: 15, dy: 15 },
  { dx: -15, dy: 15 },
  { dx: 15, dy: -15 },
  { dx: -15, dy: -15 },
];

const MIN_SEPARATION = 13;

export function placeListings<T extends Record<FilterKey, boolean> & { id: string }>(
  listings: readonly T[]
): Map<string, { x: number; y: number }> {
  const placed = new Map<string, { x: number; y: number }>();
  const byRegion = new Map<string, { x: number; y: number }[]>();

  for (const listing of listings) {
    const code = regionCodeOfListing(listing);
    const anchor = REGION_ANCHORS[code];
    const used = byRegion.get(code) ?? [];

    let chosen = anchor;
    for (const offset of OFFSET_LATTICE) {
      const candidate = { x: anchor.x + offset.dx, y: anchor.y + offset.dy };
      if (regionCode(membershipAt(candidate.x, candidate.y)) !== code) continue;
      const tooClose = used.some(
        (p) => (p.x - candidate.x) ** 2 + (p.y - candidate.y) ** 2 < MIN_SEPARATION * MIN_SEPARATION
      );
      if (tooClose) continue;
      chosen = candidate;
      break;
    }

    used.push(chosen);
    byRegion.set(code, used);
    placed.set(listing.id, chosen);
  }

  return placed;
}

/** AND across every currently-active filter; an inactive filter imposes no constraint. */
export function matchesActive(listing: Record<FilterKey, boolean>, active: Membership): boolean {
  return FILTER_KEYS.every((k) => !active[k] || listing[k]);
}
