"use client";

/** Inline SVG line chart for the drill-down panel's time-series detail. All
 * coordinates are plain arithmetic over the `values` prop, rounded to 2
 * decimal places before being written into the path/points — no trig here,
 * but the same rounding discipline applies. */

const WIDTH = 100;
const HEIGHT = 36;
const PAD_X = 2;
const PAD_Y = 4;

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function Sparkline({
  values,
  highlightIndex,
  thresholds = [75],
}: {
  values: number[];
  highlightIndex?: number | null;
  thresholds?: number[];
}) {
  if (values.length === 0) {
    return <div className="flex h-9 items-center text-xs text-zinc-400">No data.</div>;
  }
  const max = 100;
  const min = 0;
  const innerW = WIDTH - PAD_X * 2;
  const innerH = HEIGHT - PAD_Y * 2;
  const step = values.length > 1 ? innerW / (values.length - 1) : 0;

  const points = values.map((v, i) => {
    const x = round2(PAD_X + i * step);
    const ratio = (v - min) / (max - min);
    const y = round2(PAD_Y + (1 - ratio) * innerH);
    return { x, y, v };
  });

  const path = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const areaPath = `${path} L${points[points.length - 1].x},${round2(PAD_Y + innerH)} L${points[0].x},${round2(
    PAD_Y + innerH,
  )} Z`;

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="h-14 w-full"
      role="img"
      aria-label={`Trend across ${values.length} points, from ${Math.min(...values)}% to ${Math.max(...values)}%`}
      preserveAspectRatio="none"
    >
      {thresholds.map((t) => {
        const ratio = (t - min) / (max - min);
        const y = round2(PAD_Y + (1 - ratio) * innerH);
        return (
          <line
            key={t}
            x1={PAD_X}
            x2={WIDTH - PAD_X}
            y1={y}
            y2={y}
            stroke="currentColor"
            className="text-amber-700/50"
            strokeWidth={0.5}
            strokeDasharray="2,2"
          />
        );
      })}
      <path d={areaPath} fill="currentColor" className="text-amber-500/10" stroke="none" />
      <path d={path} fill="none" stroke="currentColor" className="text-amber-400" strokeWidth={1.2} strokeLinejoin="round" strokeLinecap="round" />
      {typeof highlightIndex === "number" && points[highlightIndex] ? (
        <circle cx={points[highlightIndex].x} cy={points[highlightIndex].y} r={2} className="fill-amber-300 stroke-zinc-900" strokeWidth={0.8} />
      ) : null}
    </svg>
  );
}
