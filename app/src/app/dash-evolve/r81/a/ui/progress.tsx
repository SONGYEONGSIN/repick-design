export function ProgressBar({
  pct,
  tone = "rose",
  label,
}: {
  pct: number;
  tone?: "rose" | "emerald" | "zinc";
  label: string;
}) {
  const toneClass = tone === "rose" ? "bg-rose-600" : tone === "emerald" ? "bg-emerald-600" : "bg-zinc-500";
  const clamped = Math.min(100, Math.max(0, pct));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200"
    >
      <div className={`h-full rounded-full ${toneClass}`} style={{ width: `${clamped}%` }} />
    </div>
  );
}
