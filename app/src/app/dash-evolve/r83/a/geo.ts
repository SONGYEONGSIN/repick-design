// Deterministic hex-grid geometry for the Routehive service-area map.
// Every coordinate below is produced by a pure trig formula and rounded to
// 2 decimals so the server-rendered and client-hydrated markup always match
// exactly (no floating-point drift between environments).

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export const HEX_SIZE = 46;
export const MAP_OFFSET_X = 208;
export const MAP_OFFSET_Y = 192;
export const MAP_VIEW_W = 416;
export const MAP_VIEW_H = 384;

// The map's rendered box is NOT a fluid aspect-ratio box: it is a fixed
// pixel size at two discrete breakpoints (mobile vs. `xl`+ desktop), so the
// SVG-user-unit -> screen-pixel scale factor is a known constant we can
// hand-verify, never something that drifts with viewport height. See
// MapCanvas.tsx for where these are applied as literal `w-[..px] h-[..px]`
// classes mirroring these exact numbers.
export const MOBILE_MAP_PX_W = 340;
export const MOBILE_MAP_PX_H = 314;
export const DESKTOP_MAP_PX_W = MAP_VIEW_W; // 416 — 1:1 with the viewBox
export const DESKTOP_MAP_PX_H = MAP_VIEW_H; // 384 — 1:1 with the viewBox
export const MOBILE_MAP_SCALE = MOBILE_MAP_PX_W / MAP_VIEW_W; // 0.8173...

export function axialToPixel(q: number, r: number): { x: number; y: number } {
  const x = round2(MAP_OFFSET_X + HEX_SIZE * Math.sqrt(3) * (q + r / 2));
  const y = round2(MAP_OFFSET_Y + HEX_SIZE * 1.5 * r);
  return { x, y };
}

/** Pointy-top hexagon vertices around a center, as an SVG `points` string. */
export function hexPoints(cx: number, cy: number, size: number = HEX_SIZE): string {
  const pts: string[] = [];
  for (let i = 0; i < 6; i++) {
    const angle = ((Math.PI / 180) * (60 * i - 30));
    pts.push(`${round2(cx + size * Math.cos(angle))},${round2(cy + size * Math.sin(angle))}`);
  }
  return pts.join(" ");
}

/** A point at `radius` from a center, along `angleDeg` — used to spread
 * vehicle markers around a territory's hex center. */
export function offsetPoint(cx: number, cy: number, angleDeg: number, radius: number): { x: number; y: number } {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: round2(cx + radius * Math.cos(rad)), y: round2(cy + radius * Math.sin(rad)) };
}

/** Ring-2 axial coordinates around the origin — the 12 "fringe" cells that
 * surround the 7 named territories (origin + ring 1), rendered dimmed as
 * out-of-coverage context. Derived once by hand via the standard cube-ring
 * walk, not generated at runtime. */
export const FRINGE_AXIAL: [number, number][] = [
  [-2, 2], [-1, 2], [0, 2], [1, 1], [2, 0], [2, -1],
  [2, -2], [1, -2], [0, -2], [-1, -1], [-2, 0], [-2, 1],
];

// ---- Minimum-separation guard for vehicle markers ------------------------
//
// Vehicle markers are real 24x24px HTML buttons layered over the map (see
// MapCanvas.tsx). A prior attempt placed two pairs of vehicles close enough
// in hex-axial space that their rendered hit-boxes overlapped (as little as
// ~12.6px of actually-clear space where 24px was required) at some tested
// viewport. Fixing marker *size* alone cannot fix a *spatial density*
// problem — so coordinate generation itself must guarantee a floor.
//
// MARKER_MIN_SEPARATION is expressed in SVG user-units. A prior value here
// (30) was calibrated against straight-line (Euclidean) center distance only
// — but the actual hard-gate check (axe `target-size`) measures whether two
// AXIS-ALIGNED 24x24px boxes overlap, which depends on the PER-AXIS gap
// (|dx| and |dy| independently), not the radial distance between centers.
// Two 24px boxes can be a full 30+px apart center-to-center and still
// overlap if that 30px is split roughly evenly across both axes (e.g.
// dx=23.2, dy=21.4 — Euclidean distance 31.56, yet both axes are under the
// 24px floor, so the boxes overlap by ~1-3px on each axis). This is exactly
// what a live Playwright measurement of the 30-unit version showed at
// 390/412/1280px: several pairs sat at Euclidean distance 31.5-32.6 while
// still geometrically overlapping as squares.
//
// The fix: size the Euclidean floor for the WORST-CASE angle (45 degrees,
// where a radial distance splits evenly into dx=dy=D/sqrt(2)) rather than
// for the best case. Requiring each axis to clear 24px at the smaller of
// the two fixed render scales (mobile, MOBILE_MAP_SCALE ~= 0.8173x) means
// each axis needs >= 24 / 0.8173 =~ 29.37 user-units of clearance; at the
// 45-degree worst case that requires a full Euclidean separation of
// 29.37 * sqrt(2) =~ 41.53 user-units. 44 gives a small safety margin
// beyond that (worst-case per-axis clearance ~25.4px instead of exactly
// 24px) without needing per-axis-specific push logic.
export const MARKER_MIN_SEPARATION = 44;

/**
 * Deterministic minimum-separation pass. Walks every pair exactly once, in
 * the fixed input order (vehicle-id order), and — if a pair would render
 * closer than `minDist` user-units apart — pushes the SECOND point in that
 * pair directly out to exactly `minDist`, along the line from the first
 * point, rounded to 2 decimals. If the two points happen to coincide
 * (distance 0, not expected with this page's data but handled for safety)
 * it falls back to a fixed 45-degree diagonal instead of leaving the
 * direction undefined. No `Math.random`, no iteration beyond one O(n^2)
 * pass, so the result is identical on every render.
 */
export function enforceMinSeparation<T extends { x: number; y: number }>(
  points: readonly T[],
  minDist: number = MARKER_MIN_SEPARATION,
): T[] {
  const out = points.map((p) => ({ ...p }));
  for (let i = 0; i < out.length; i++) {
    for (let j = i + 1; j < out.length; j++) {
      const dx = out[j].x - out[i].x;
      const dy = out[j].y - out[i].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < minDist) {
        const angle = dist > 0.01 ? Math.atan2(dy, dx) : (45 * Math.PI) / 180;
        out[j] = { ...out[j], x: round2(out[i].x + minDist * Math.cos(angle)), y: round2(out[i].y + minDist * Math.sin(angle)) };
      }
    }
  }
  return out;
}
