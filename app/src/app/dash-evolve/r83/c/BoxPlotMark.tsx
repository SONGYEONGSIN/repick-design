import type { FiveNumber, Severity } from "./data";

const SEVERITY_STROKE: Record<Severity, string> = {
  stable: "stroke-emerald-400",
  watch: "stroke-amber-400",
  drift: "stroke-rose-400",
};

const SEVERITY_FILL: Record<Severity, string> = {
  stable: "fill-emerald-400/25",
  watch: "fill-amber-400/25",
  drift: "fill-rose-400/25",
};

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Pure generative-SVG box-and-whisker mark. Plots `current`'s five-number summary against a
 * faint `baseline` reference band so drift is visible via *position*, not color alone. All
 * coordinates are plain linear-interpolation arithmetic on hardcoded numbers, rounded to 2
 * decimals — no trig, no randomness, identical on server and client.
 */
export function BoxPlotMark({
  baseline,
  current,
  severity,
  height = 56,
  boxTop = 18,
  boxHeight = 20,
}: {
  baseline: FiveNumber;
  current: FiveNumber;
  severity: Severity;
  height?: number;
  boxTop?: number;
  boxHeight?: number;
}) {
  const width = 216;
  const padX = 8;
  const plotWidth = width - padX * 2;

  const domainMin = Math.min(baseline.min, current.min);
  const domainMax = Math.max(baseline.max, current.max);
  const domainSpan = domainMax - domainMin || 1;
  const pad = domainSpan * 0.08;
  const lo = domainMin - pad;
  const hi = domainMax + pad;
  const span = hi - lo || 1;

  function x(value: number): number {
    return round2(padX + ((value - lo) / span) * plotWidth);
  }

  const mid = boxTop + boxHeight / 2;
  const capHalf = Math.min(10, boxHeight / 2 + 4);

  const stroke = SEVERITY_STROKE[severity];
  const fill = SEVERITY_FILL[severity];

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="block w-full"
      role="img"
      aria-hidden="true"
      preserveAspectRatio="none"
    >
      {/* Baseline whisker band (training-window min–max): the full faint reference range. */}
      <rect
        x={x(baseline.min)}
        y={2}
        width={Math.max(0, x(baseline.max) - x(baseline.min))}
        height={height - 4}
        className="fill-zinc-100/5"
        rx={2}
      />
      {/* Baseline box band (training-window Q1–Q3): the "normal variation" zone. */}
      <rect
        x={x(baseline.q1)}
        y={2}
        width={Math.max(0, x(baseline.q3) - x(baseline.q1))}
        height={height - 4}
        className="fill-cyan-400/10"
        rx={2}
      />
      {/* Baseline median, dashed reference line. */}
      <line
        x1={x(baseline.median)}
        x2={x(baseline.median)}
        y1={2}
        y2={height - 2}
        className="stroke-zinc-500"
        strokeWidth={1}
        strokeDasharray="2,2"
      />

      {/* Current whisker (min–max). */}
      <line x1={x(current.min)} x2={x(current.max)} y1={mid} y2={mid} className={stroke} strokeWidth={1.5} />
      <line x1={x(current.min)} x2={x(current.min)} y1={mid - capHalf / 2} y2={mid + capHalf / 2} className={stroke} strokeWidth={1.5} />
      <line x1={x(current.max)} x2={x(current.max)} y1={mid - capHalf / 2} y2={mid + capHalf / 2} className={stroke} strokeWidth={1.5} />

      {/* Current box (Q1–Q3). */}
      <rect
        x={x(current.q1)}
        y={boxTop}
        width={Math.max(1, x(current.q3) - x(current.q1))}
        height={boxHeight}
        className={`${fill} ${stroke}`}
        strokeWidth={1.5}
        rx={2}
      />

      {/* Current median tick. */}
      <line
        x1={x(current.median)}
        x2={x(current.median)}
        y1={boxTop - 3}
        y2={boxTop + boxHeight + 3}
        className={stroke}
        strokeWidth={2}
      />
    </svg>
  );
}
