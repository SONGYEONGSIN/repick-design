const WIDTH = 72;
const HEIGHT = 24;
const PAD = 2;

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * Tiny deterministic trend line — fixed six-point series, decorative + additive only (the row it
 * sits in already states the exact figure and the signed delta in text, so this never carries
 * information alone). Kept a single neutral tone rather than color-coded, since "spend went up"
 * is not inherently bad or good here — the text delta tag next to it does that semantic work.
 */
export function Sparkline({ values }: { values: number[] }) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = Math.max(max - min, 1);
  const innerW = WIDTH - PAD * 2;
  const innerH = HEIGHT - PAD * 2;
  const step = innerW / (values.length - 1);

  const points = values.map((v, i) => {
    const x = round2(PAD + i * step);
    const y = round2(PAD + innerH * (1 - (v - min) / span));
    return `${x},${y}`;
  });

  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="h-6 w-[72px] flex-shrink-0"
      aria-hidden="true"
    >
      <polyline
        points={points.join(" ")}
        fill="none"
        stroke="#a1a1aa"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
