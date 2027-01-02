import { TRAIT_KEYS, TRAIT_SHORT, TOTAL_POINTS, type Weights } from "./data";
import { ACCENT, ACCENT_TEXT, BORDER_STRONG, MUTED } from "./tokens";

const CX = 100;
const CY = 100;
const MAX_R = 74;
const LABEL_R = 92;

// Fixed unit vectors for the four axes (top / right / bottom / left) -- hardcoded rather than
// computed from Math.cos/Math.sin at render time, so there is no floating-point surface at all
// between the server render and the first client render of the same weights.
const AXIS_UNIT: Record<(typeof TRAIT_KEYS)[number], [number, number]> = {
  condition: [0, -1],
  price: [1, 0],
  speed: [0, 1],
  trust: [-1, 0],
};

function point(unit: [number, number], fraction: number): string {
  const x = CX + unit[0] * MAX_R * fraction;
  const y = CY + unit[1] * MAX_R * fraction;
  return `${x},${y}`;
}

/**
 * The live visualization: a four-axis polygon whose vertices sit exactly at each slider's current
 * share of the fixed 100-point total, re-drawn on every allocation change. `aria-hidden` -- the
 * same four numbers are already exposed as real, operable `<input type="range">` values and their
 * live badges right next to it, so hiding the drawing loses no information for assistive tech.
 */
export function RadarChart({ weights }: { weights: Weights }) {
  const livePoints = TRAIT_KEYS.map((key) => point(AXIS_UNIT[key], weights[key] / TOTAL_POINTS)).join(" ");
  const guideRings = [0.25, 0.5, 0.75, 1];

  return (
    <svg aria-hidden="true" viewBox="0 0 200 200" className="h-full w-full max-w-[280px]">
      {guideRings.map((fraction) => (
        <polygon
          key={fraction}
          points={TRAIT_KEYS.map((key) => point(AXIS_UNIT[key], fraction)).join(" ")}
          fill="none"
          stroke={BORDER_STRONG}
          strokeWidth={1}
        />
      ))}
      {TRAIT_KEYS.map((key) => (
        <line
          key={key}
          x1={CX}
          y1={CY}
          x2={CX + AXIS_UNIT[key][0] * MAX_R}
          y2={CY + AXIS_UNIT[key][1] * MAX_R}
          stroke={BORDER_STRONG}
          strokeWidth={1}
        />
      ))}

      <polygon points={livePoints} fill={ACCENT} fillOpacity={0.22} stroke={ACCENT} strokeWidth={2.5} strokeLinejoin="round" />
      {TRAIT_KEYS.map((key) => {
        const [x, y] = point(AXIS_UNIT[key], weights[key] / TOTAL_POINTS).split(",").map(Number);
        return <circle key={key} cx={x} cy={y} r={3.5} fill={ACCENT} />;
      })}

      {TRAIT_KEYS.map((key) => {
        const [lx, ly] = point(AXIS_UNIT[key], LABEL_R / MAX_R).split(",").map(Number);
        return (
          <text
            key={key}
            x={lx}
            y={ly}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={11}
            fontWeight={600}
            letterSpacing="1.2"
            fill={MUTED}
          >
            {TRAIT_SHORT[key].toUpperCase()}
          </text>
        );
      })}
      <text x={CX} y={CY + 4} textAnchor="middle" fontSize={11} fontWeight={800} fill={ACCENT_TEXT}>
        {weights.condition}/{weights.price}/{weights.speed}/{weights.trust}
      </text>
    </svg>
  );
}
