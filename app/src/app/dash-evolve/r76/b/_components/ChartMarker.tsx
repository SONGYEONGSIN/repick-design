import type { MarkerShape } from "../data";

/** Renders a distinct marker shape per entity so series stay distinguishable
 * without relying on color alone (paired with each entity's line style). */
export function ChartMarker({
  shape,
  x,
  y,
  size = 4,
  className = "",
}: {
  shape: MarkerShape;
  x: number;
  y: number;
  size?: number;
  className?: string;
}) {
  if (shape === "circle") {
    return <circle cx={x} cy={y} r={size} className={className} />;
  }
  if (shape === "square") {
    return (
      <rect
        x={x - size}
        y={y - size}
        width={size * 2}
        height={size * 2}
        className={className}
      />
    );
  }
  const d = `M ${x} ${y - size} L ${x + size} ${y} L ${x} ${y + size} L ${x - size} ${y} Z`;
  return <path d={d} className={className} />;
}
