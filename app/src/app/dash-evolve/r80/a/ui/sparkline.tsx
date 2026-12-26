export function Sparkline({
  values,
  width = 64,
  height = 20,
  stroke = "#fb7185",
  className = "",
}: {
  values: number[];
  width?: number;
  height?: number;
  stroke?: string;
  className?: string;
}) {
  const valid = values.filter((v) => v > 0);
  const min = valid.length ? Math.min(...valid) : 0;
  const max = valid.length ? Math.max(...valid) : 1;
  const range = max - min || 1;
  const stepX = width / Math.max(1, values.length - 1);

  const points = values.map((v, i) => {
    const x = Math.round(i * stepX * 100) / 100;
    if (v <= 0) return null;
    const y = Math.round((height - ((v - min) / range) * height) * 100) / 100;
    return { x, y };
  });

  const path = points
    .map((p, i) => (p ? `${i === 0 || !points[i - 1] ? "M" : "L"}${p.x},${p.y}` : null))
    .filter(Boolean)
    .join(" ");

  const last = [...points].reverse().find((p) => p);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      role="img"
      aria-hidden="true"
    >
      <path d={path} fill="none" stroke={stroke} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      {last ? <circle cx={last.x} cy={last.y} r={1.6} fill={stroke} /> : null}
    </svg>
  );
}
