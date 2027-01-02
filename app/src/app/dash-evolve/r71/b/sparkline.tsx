// A minimal, deterministic sparkline: coordinates are computed directly from the values handed in
// (no smoothing, no randomness) and rounded to 2 decimals. Purely supplementary — every number it
// visualizes is already shown as text elsewhere on the page (the trend badge and the per-week
// table), so marking it aria-hidden hides no unique information.

interface SparklineProps {
  values: number[];
  width?: number;
  height?: number;
}

export function Sparkline({ values, width = 96, height = 28 }: SparklineProps) {
  if (values.length < 2) return null;

  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const stepX = width / (values.length - 1);

  const points = values
    .map((v, i) => {
      const x = Math.round(i * stepX * 100) / 100;
      const y = Math.round((height - ((v - min) / range) * height) * 100) / 100;
      return `${x},${y}`;
    })
    .join(" ");

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      className="shrink-0 overflow-visible motion-reduce:transition-none"
    >
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
