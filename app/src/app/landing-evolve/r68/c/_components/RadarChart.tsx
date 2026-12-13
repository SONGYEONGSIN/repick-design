import {
  AXIS_ANGLES,
  RADAR_AXES,
  pointsToPath,
  polarPoint,
  radarPoints,
  type Aggregate,
} from "../data";

const CX = 100;
const CY = 100;
const MAX_R = 68;
const LABEL_R = 86;

/**
 * Two overlaid polygons on one four-axis radar: the currently-selected condition floor's
 * aggregate vs. the full, unfiltered pool. The SVG itself is `aria-hidden` — it's a redundant
 * visual encoding of numbers that are already rendered as real text in the `<dl>` beneath it, so a
 * screen-reader user loses nothing by skipping the drawing.
 */
export function RadarChart({ current, baseline }: { current: Aggregate; baseline: Aggregate }) {
  const currentPts = radarPoints(current, CX, CY, MAX_R);
  const baselinePts = radarPoints(baseline, CX, CY, MAX_R);
  const rings = [25, 50, 75, 100];

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 200"
      className="h-full w-full max-w-[260px]"
    >
      {rings.map((pct) => {
        const ringPts = AXIS_ANGLES.map((angle) => polarPoint(CX, CY, (pct / 100) * MAX_R, angle));
        return (
          <polygon
            key={pct}
            points={pointsToPath(ringPts)}
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth={1}
          />
        );
      })}
      {AXIS_ANGLES.map((angle, i) => {
        const [x, y] = polarPoint(CX, CY, MAX_R, angle);
        return (
          <line key={i} x1={CX} y1={CY} x2={x} y2={y} stroke="rgba(255,255,255,0.08)" strokeWidth={1} />
        );
      })}

      {/* Full-pool baseline — outline only, no fill, so it never visually competes with the
          filled "this floor" polygon drawn on top of it. */}
      <polygon
        points={pointsToPath(baselinePts)}
        fill="none"
        stroke="#71717A"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />

      {/* Current floor — the live, filled polygon. */}
      <polygon
        points={pointsToPath(currentPts)}
        fill="#059669"
        fillOpacity={0.28}
        stroke="#34D399"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {currentPts.map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={2.6} fill="#34D399" />
      ))}

      {RADAR_AXES.map((axis, i) => {
        const [x, y] = polarPoint(CX, CY, LABEL_R, AXIS_ANGLES[i]);
        return (
          <text
            key={axis.key}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={11}
            fontWeight={600}
            letterSpacing="0.12em"
            fill="#A1A1AA"
          >
            {axis.label.toUpperCase()}
          </text>
        );
      })}
    </svg>
  );
}
