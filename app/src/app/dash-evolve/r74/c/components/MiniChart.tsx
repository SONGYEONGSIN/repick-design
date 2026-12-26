'use client';

/**
 * A single pane's chart. All coordinates are derived from the `values` prop with Math only and
 * rounded to 2 decimals before they reach the SVG — no Date/random anywhere.
 *
 * The hover/focus "crosshair" is drawn as part of the SVG's own markup (a line + circle that only
 * render when `hoveredIndex` is not null) rather than a separate absolutely-positioned tooltip
 * element, and detail text lives in the one visible, `aria-live` status line under the chart that
 * the parent pane owns — never a floating per-point bubble.
 *
 * The invisible hit-target buttons are stacked on top of the SVG with CSS grid (`grid-area: 1 / 1`
 * on both layers), not `position: absolute`, so there is nothing here that could inflate any
 * ancestor's scrollWidth.
 */

const WIDTH = 480;
const HEIGHT = 160;
const PAD_X = 10;
const PAD_Y = 14;

const round2 = (n: number) => Math.round(n * 100) / 100;

export type MiniChartProps = {
  idPrefix: string;
  values: number[];
  dayLabels: string[];
  colorClass: string; // tailwind text-* color utility applied to the stroke via currentColor
  hoveredIndex: number | null;
  onHoverIndex: (index: number | null) => void;
  formatValue: (v: number) => string;
};

export default function MiniChart({
  idPrefix,
  values,
  dayLabels,
  colorClass,
  hoveredIndex,
  onHoverIndex,
  formatValue,
}: MiniChartProps) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const stepX = (WIDTH - PAD_X * 2) / (values.length - 1);

  const coords = values.map((v, i) => ({
    x: round2(PAD_X + i * stepX),
    y: round2(HEIGHT - PAD_Y - ((v - min) / range) * (HEIGHT - PAD_Y * 2)),
  }));

  const linePoints = coords.map((c) => `${c.x},${c.y}`).join(" ");
  const areaPoints = `${PAD_X},${HEIGHT - PAD_Y} ${linePoints} ${WIDTH - PAD_X},${HEIGHT - PAD_Y}`;

  const hovered = hoveredIndex !== null ? coords[hoveredIndex] : null;

  return (
    <div className="w-full">
      <div className="grid h-36 w-full">
        <div className={`${colorClass} [grid-area:1/1]`}>
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            className="h-full w-full"
            preserveAspectRatio="none"
            role="img"
            aria-label={`${idPrefix} trend line across ${values.length} days`}
          >
            <polyline points={areaPoints} fill="currentColor" fillOpacity={0.08} stroke="none" />
            <polyline
              points={linePoints}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            {hovered && (
              <>
                <line
                  x1={hovered.x}
                  x2={hovered.x}
                  y1={PAD_Y}
                  y2={HEIGHT - PAD_Y}
                  stroke="currentColor"
                  strokeOpacity={0.35}
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />
                <circle cx={hovered.x} cy={hovered.y} r={3.5} fill="currentColor" />
              </>
            )}
          </svg>
        </div>
        <div
          className="[grid-area:1/1] grid"
          style={{ gridTemplateColumns: `repeat(${values.length}, minmax(0, 1fr))` }}
        >
          {values.map((v, i) => (
            <button
              key={i}
              type="button"
              className="h-full w-full rounded-sm focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-indigo-600"
              onMouseEnter={() => onHoverIndex(i)}
              onMouseLeave={() => onHoverIndex(null)}
              onFocus={() => onHoverIndex(i)}
              onBlur={() => onHoverIndex(null)}
              aria-label={`${dayLabels[i]}: ${formatValue(v)}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
