"use client";

import { useState } from "react";
import { VALUE_SERIES, MONTHS, type TimeSeries } from "./data";
import {
  bandDollarAt,
  compCountAt,
  confidenceAt,
  fairEstimateAt,
  formatUsd,
  priceAt,
  verdictAt,
  VERDICT_COPY,
} from "./model";
import { FOCUS_RING, MUTED_TEXT, STAT_LABEL, PROSE_16 } from "./theme";

const CONFIDENCE_LABEL = { low: "Low", medium: "Medium", high: "High" } as const;

/**
 * Section 3 \u2014 the manipulation test applied a second way: switching the category tab
 * recomputes every stat in the table below in real time, from the SAME lifted month (`heroIndex`,
 * the Hero's own scrub position) that drives the Hero device \u2014 it is not a second, disconnected
 * mechanism, and the state stays alive here rather than resetting to a canned default.
 */
export function ValueSection({ heroIndex }: { heroIndex: number }) {
  const [activeId, setActiveId] = useState<TimeSeries["id"]>(VALUE_SERIES[0].id);
  const active = VALUE_SERIES.find((s) => s.id === activeId) ?? VALUE_SERIES[0];

  const price = priceAt(active, heroIndex);
  const fair = fairEstimateAt(active, heroIndex);
  const band = bandDollarAt(active, heroIndex);
  const comps = compCountAt(active, heroIndex);
  const confidence = confidenceAt(active, heroIndex);
  const verdict = verdictAt(active, heroIndex);

  return (
    <section id="value" className="border-t border-white/10 px-4 py-24 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <p className={`${STAT_LABEL} ${MUTED_TEXT}`}>One model, every category</p>
        <h2
          className="mt-2 text-[clamp(1.75rem,2.6vw+1rem,2.75rem)] font-extrabold tracking-[-0.02em] text-white"
          style={{ fontFamily: "var(--font-display-mono)" }}
        >
          The same fair-price math, wherever you point it
        </h2>
        <p className={`mt-3 ${PROSE_16} text-base font-normal leading-[1.6] text-zinc-300`}>
          Switch categories without losing your place on the timeline{" \u2014 "}this table stays
          on the same month you scrubbed to in the Hero above, {MONTHS[heroIndex].date}.
        </p>

        <div role="group" aria-label="Choose a category" className="mt-6 flex flex-wrap gap-2">
          {VALUE_SERIES.map((series) => {
            const isActive = series.id === activeId;
            return (
              <button
                key={series.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveId(series.id)}
                className={[
                  "rounded-full border px-3 py-2 text-[12px] font-semibold transition-colors",
                  isActive ? "border-transparent bg-rose-600 text-white" : "border-white/15 text-zinc-300 hover:border-white/30",
                  FOCUS_RING,
                ].join(" ")}
              >
                {series.category}
              </button>
            );
          })}
        </div>

        <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm font-semibold text-white">{active.name}</p>
            <p className={`text-xs font-normal tabular-nums ${MUTED_TEXT}`}>{MONTHS[heroIndex].date}</p>
          </div>

          <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-5">
            <div>
              <dt className={`${STAT_LABEL} ${MUTED_TEXT}`}>Asking price</dt>
              <dd className="mt-1 text-lg font-extrabold tabular-nums text-white">{formatUsd(price)}</dd>
            </div>
            <div>
              <dt className={`${STAT_LABEL} ${MUTED_TEXT}`}>Fair estimate</dt>
              <dd className="mt-1 text-lg font-extrabold tabular-nums text-white">
                {formatUsd(fair)} <span className={`text-xs font-normal ${MUTED_TEXT}`}>{"\u00b1"}{formatUsd(band)}</span>
              </dd>
            </div>
            <div>
              <dt className={`${STAT_LABEL} ${MUTED_TEXT}`}>Confidence</dt>
              <dd className="mt-1 text-lg font-extrabold text-white">{CONFIDENCE_LABEL[confidence]}</dd>
            </div>
            <div>
              <dt className={`${STAT_LABEL} ${MUTED_TEXT}`}>Comparable sales</dt>
              <dd className="mt-1 text-lg font-extrabold tabular-nums text-white">{comps}</dd>
            </div>
            <div>
              <dt className={`${STAT_LABEL} ${MUTED_TEXT}`}>Verdict</dt>
              <dd className="mt-1 text-lg font-extrabold text-rose-300">{VERDICT_COPY[verdict].label}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  );
}
