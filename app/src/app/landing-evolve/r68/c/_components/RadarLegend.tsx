import { Fragment } from "react";
import { Gauge, Minus, PiggyBank, ShieldCheck, Target, TrendingDown, TrendingUp } from "lucide-react";
import { RADAR_AXES, type Aggregate, type RadarAxisKey } from "../data";

const AXIS_ICON: Record<RadarAxisKey, typeof Gauge> = {
  avgMatch: Target,
  avgSavings: PiggyBank,
  verifiedPct: ShieldCheck,
  avgCondition: Gauge,
};

/**
 * The real numbers behind the radar drawing — a definition list, `dt`/`dd` as DIRECT children of
 * `dl` (no wrapping div), icon inside the `dt`. This is the chart's actual accessible content; the
 * SVG next to it is `aria-hidden` and purely decorative.
 */
export function RadarLegend({ current, baseline }: { current: Aggregate; baseline: Aggregate }) {
  return (
    <dl className="grid min-w-0 grid-cols-1 gap-y-2 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-baseline sm:gap-x-3 sm:gap-y-3">
      {RADAR_AXES.map((axis) => {
        const Icon = AXIS_ICON[axis.key];
        const curVal = current[axis.key];
        const baseVal = baseline[axis.key];
        const delta = curVal - baseVal;
        const Trend = delta > 0 ? TrendingUp : delta < 0 ? TrendingDown : Minus;
        return (
          <Fragment key={axis.key}>
            <dt className="flex items-center gap-1 text-[11px] font-semibold tracking-[0.02em] text-zinc-300 sm:gap-1.5 sm:text-[12px]">
              <Icon aria-hidden className="h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5" style={{ color: "#34D399" }} />
              {axis.label}
            </dt>
            <dd className="flex min-w-0 flex-wrap items-center gap-x-1 gap-y-0.5 font-mono text-[11px] tabular-nums text-zinc-400 sm:gap-x-1.5 sm:text-[12px]">
              <span className="shrink-0 text-[13px] font-semibold text-white sm:text-[14px]">{curVal}%</span>
              <Trend aria-hidden className="h-3 w-3 shrink-0 text-zinc-400" />
              <span className="hidden min-w-0 sm:inline">{baseVal}% full fleet</span>
              <span className="min-w-0 sm:hidden">{baseVal}%</span>
            </dd>
          </Fragment>
        );
      })}
    </dl>
  );
}
