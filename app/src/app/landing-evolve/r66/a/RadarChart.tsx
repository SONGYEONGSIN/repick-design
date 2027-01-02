import { RADAR_AXES, WEIGHT_MAX, type Weights } from "./data";

const CENTER = 100;
const RADIUS = 78;

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function point(unit: [number, number], fraction: number): [number, number] {
  const x = CENTER + unit[0] * RADIUS * fraction;
  const y = CENTER + unit[1] * RADIUS * fraction;
  return [round2(x), round2(y)];
}

/**
 * Purely decorative — the same three numbers it draws are already fully exposed (and keyboard
 * + screen-reader operable) as the range sliders above it and as the ranked list below it, so
 * hiding this SVG from the accessibility tree loses no information.
 */
export function RadarChart({ weights }: { weights: Weights }) {
  const liveVertices = RADAR_AXES.map((axis) =>
    point(axis.unit, weights[axis.key] / WEIGHT_MAX),
  );
  const livePath = liveVertices.map((p) => p.join(",")).join(" ");

  const guideRings = [0.33, 0.66, 1];

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 200 200"
      className="h-full w-full"
    >
      {guideRings.map((f) => {
        const pts = RADAR_AXES.map((axis) => point(axis.unit, f).join(",")).join(" ");
        return (
          <polygon
            key={f}
            points={pts}
            fill="none"
            stroke="#27272a"
            strokeWidth={1}
          />
        );
      })}
      {RADAR_AXES.map((axis) => {
        const [x, y] = point(axis.unit, 1);
        return (
          <line
            key={axis.key}
            x1={CENTER}
            y1={CENTER}
            x2={x}
            y2={y}
            stroke="#27272a"
            strokeWidth={1}
          />
        );
      })}
      <polygon points={livePath} fill="#5ea50033" stroke="#7ccf00" strokeWidth={2} />
      {liveVertices.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={3.5} fill="#7ccf00" />
      ))}
    </svg>
  );
}
