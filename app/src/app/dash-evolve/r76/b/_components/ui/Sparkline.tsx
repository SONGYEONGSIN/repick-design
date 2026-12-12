import { round2 } from "../../lib/geometry";

/** Decorative trend line. The numeric story is always carried in visible text
 * beside it (current value + delta), so this SVG is purely supplementary and
 * safe to mark aria-hidden. */
export function Sparkline({
  values,
  width = 96,
  height = 28,
  strokeClassName = "stroke-violet-400",
}: {
  values: number[];
  width?: number;
  height?: number;
  strokeClassName?: string;
}) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const stepX = width / (values.length - 1);
  const points = values
    .map((v, i) => {
      const x = round2(i * stepX);
      const y = round2(height - ((v - min) / range) * (height - 4) - 2);
      return `${x},${y}`;
    })
    .join(" ");
  const last = values[values.length - 1];
  const lastX = round2((values.length - 1) * stepX);
  const lastY = round2(height - ((last - min) / range) * (height - 4) - 2);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      aria-hidden="true"
      className="overflow-visible"
    >
      <polyline
        points={points}
        fill="none"
        className={strokeClassName}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx={lastX} cy={lastY} r={2} className={strokeClassName} fill="currentColor" />
    </svg>
  );
}
