// Deterministic geometry helpers for the radar/bar charts.
// Trig is seeded entirely by fixed angle inputs (no Math.random/Date.now);
// every coordinate is rounded to 2 decimals before use.

export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Angle in degrees for axis `index` of `total`, starting at the top, clockwise. */
export function axisAngleDeg(index: number, total: number): number {
  return -90 + (360 / total) * index;
}

export interface Point {
  x: number;
  y: number;
}

export function polarPoint(cx: number, cy: number, radius: number, angleDeg: number): Point {
  const rad = (angleDeg * Math.PI) / 180;
  return {
    x: round2(cx + radius * Math.cos(rad)),
    y: round2(cy + radius * Math.sin(rad)),
  };
}

/** Builds the polygon point string for a ring (grid line) or a dataset at the given value ratios (0-1). */
export function buildPolygonPoints(
  cx: number,
  cy: number,
  maxRadius: number,
  ratios: number[],
): string {
  const total = ratios.length;
  return ratios
    .map((ratio, i) => {
      const p = polarPoint(cx, cy, maxRadius * ratio, axisAngleDeg(i, total));
      return `${p.x},${p.y}`;
    })
    .join(" ");
}
