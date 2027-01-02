import { CheckCircle2, TrendingDown, TrendingUp, HelpCircle } from "lucide-react";
import type { TimeSeries } from "./data";
import {
  bandDollarAt,
  compCountAt,
  confidenceAt,
  fairEstimateAt,
  formatUsd,
  verdictAt,
  VERDICT_COPY,
  type Verdict,
} from "./model";
import { MUTED_TEXT, STAT_LABEL } from "./theme";

const VERDICT_ICON: Record<Verdict, typeof CheckCircle2> = {
  thin: HelpCircle,
  fair: CheckCircle2,
  below: TrendingDown,
  above: TrendingUp,
};

const VERDICT_TONE: Record<Verdict, string> = {
  thin: MUTED_TEXT,
  fair: "text-zinc-200",
  below: "text-rose-300",
  above: "text-zinc-200",
};

const CONFIDENCE_LABEL = { low: "Low confidence", medium: "Medium confidence", high: "High confidence" } as const;

/**
 * The verdict + confidence-interval readout. Every number here is derived from `series`/`index`
 * by the functions in `model.ts` \u2014 nothing in this component hardcodes a price, a band width,
 * or a comp count, so it renders correctly for any time-series passed in, at any month.
 */
export function VerdictCard({ series, index }: { series: TimeSeries; index: number }) {
  const verdict = verdictAt(series, index);
  const fair = fairEstimateAt(series, index);
  const band = bandDollarAt(series, index);
  const comps = compCountAt(series, index);
  const confidence = confidenceAt(series, index);
  const copy = VERDICT_COPY[verdict];
  const Icon = VERDICT_ICON[verdict];

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <p className={`${STAT_LABEL} ${MUTED_TEXT}`}>Fair-price verdict</p>
      <div className={`mt-2 flex items-center gap-2 text-lg font-extrabold tracking-[-0.01em] ${VERDICT_TONE[verdict]}`}>
        <Icon size={18} aria-hidden="true" className="shrink-0" />
        <span>{copy.label}</span>
      </div>
      <p className={`mt-1 text-sm font-normal leading-[1.6] ${MUTED_TEXT}`}>{copy.detail(series, index)}</p>

      <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-white/10 pt-4">
        <div>
          <dt className={`${STAT_LABEL} ${MUTED_TEXT}`}>Fair estimate</dt>
          <dd className="mt-1 text-base font-extrabold tabular-nums text-white">
            {formatUsd(fair)} <span className={`text-xs font-normal ${MUTED_TEXT}`}>{"\u00b1"}{formatUsd(band)}</span>
          </dd>
        </div>
        <div>
          <dt className={`${STAT_LABEL} ${MUTED_TEXT}`}>Confidence</dt>
          <dd className="mt-1 text-base font-extrabold text-white">{CONFIDENCE_LABEL[confidence]}</dd>
        </div>
        <div>
          <dt className={`${STAT_LABEL} ${MUTED_TEXT}`}>Comparable sales</dt>
          <dd className="mt-1 text-base font-extrabold tabular-nums text-white">{comps}</dd>
        </div>
      </dl>
    </div>
  );
}
