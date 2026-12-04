import type { HistogramBin } from "./model";
import { round2 } from "./model";
import { ACCENT, BORDER, MUTED_FAINT, SURFACE_TINT } from "./tokens";

interface HistogramProps {
  bins: readonly HistogramBin[];
  maxBin: number;
}

// A compact SVG whose own viewBox ratio (height / width) is ~0.33 — well inside the 0.33-0.43 band
// that leaves real fold budget on mobile, instead of a tall fixed-aspect photo block. The ratio is
// expressed once via the wrapper's `aspect-[...]` class, so the chart scales purely from its
// container width with no JS measurement and no media query.
const VIEW_W = 400;
const VIEW_H = 132;
const GAP = 6;
const TOP_PAD = 6;
const BOTTOM_PAD = 16;

export function Histogram({ bins, maxBin }: HistogramProps) {
  const n = bins.length;
  const barW = round2((VIEW_W - GAP * (n - 1)) / n);
  const baseline = VIEW_H - BOTTOM_PAD;
  const trackH = round2(baseline - TOP_PAD);
  const safeMax = maxBin || 1;

  return (
    <div className="min-w-0">
      <div className="aspect-[400/132] w-full" aria-hidden="true">
        <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} preserveAspectRatio="none" className="h-full w-full">
          {bins.map((bin, i) => {
            const x = round2(i * (barW + GAP));
            const fullH = round2(Math.max((bin.fullCount / safeMax) * trackH, bin.fullCount > 0 ? 2 : 0));
            const filledH = round2(Math.max((bin.filteredCount / safeMax) * trackH, bin.filteredCount > 0 ? 3 : 0));
            const fullY = round2(baseline - fullH);
            const filledY = round2(baseline - filledH);
            return (
              <g key={bin.index}>
                <rect x={x} y={TOP_PAD} width={barW} height={trackH} rx={2.5} fill={SURFACE_TINT} />
                {bin.fullCount > 0 && <rect x={x} y={fullY} width={barW} height={fullH} rx={2.5} fill={BORDER} />}
                {bin.filteredCount > 0 && <rect x={x} y={filledY} width={barW} height={filledH} rx={2.5} fill={ACCENT} />}
              </g>
            );
          })}
        </svg>
      </div>
      <div className="mt-1.5 flex items-center justify-between text-[10px] font-normal tabular-nums" style={{ color: MUTED_FAINT }}>
        <span>${bins[0]?.lo ?? 0}</span>
        <span>${bins[bins.length - 1]?.hi ?? 0}+</span>
      </div>
    </div>
  );
}
