export function Progress({
  value,
  max = 100,
  label,
  className = "w-full",
  trackClassName = "bg-white/10",
  barClassName = "bg-violet-400",
}: {
  value: number;
  max?: number;
  label: string;
  className?: string;
  trackClassName?: string;
  barClassName?: string;
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div
      className={`h-1.5 overflow-hidden rounded-full ${trackClassName} ${className}`}
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(value)}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <div
        className={`h-full rounded-full ${barClassName} motion-safe:transition-[width] motion-safe:duration-300`}
        style={{ width: `${round2(pct)}%` }}
      />
    </div>
  );
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
