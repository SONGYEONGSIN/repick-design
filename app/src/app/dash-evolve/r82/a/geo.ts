// Deterministic hex-grid geometry for the Routehive service-area map.
// Every coordinate below is produced by a pure trig formula and rounded to
// 2 decimals so the server-rendered and client-hydrated markup always match
// exactly (no floating-point drift between environments).

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export const HEX_SIZE = 62;
export const MAP_OFFSET_X = 262;
export const MAP_OFFSET_Y = 272;
export const MAP_VIEW_W = 524;
export const MAP_VIEW_H = 544;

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
 * vehicle markers and route waypoints around a territory's hex center. */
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
