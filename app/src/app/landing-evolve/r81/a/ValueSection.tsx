"use client";

import { useId } from "react";
import { AlertTriangle, Check, Minus, TrendingDown } from "lucide-react";
import { DiffControl } from "./DiffControl";
import {
  COLUMN_LABEL,
  PAIRS,
  applicableCount,
  flaggedCount,
  headlineFor,
  priceDelta,
  rowsForPair,
  type PairId,
  type RowStatus,
} from "./data";
import {
  ACCENT_SOFT_HEX,
  ACCENT_TEXT,
  CAPTION,
  EYEBROW,
  FIG_CAPTION,
  FLAGGED_HEX,
  GOOD_HEX,
  MUTED_TEXT,
  PROSE_460,
} from "./tokens";
import { Reveal } from "./Reveal";

const STATUS_META: Record<RowStatus, { label: string; icon: typeof Check; color: string }> = {
  flagged: { label: "Flagged", icon: AlertTriangle, color: FLAGGED_HEX },
  improved: { label: "Improved", icon: TrendingDown, color: GOOD_HEX },
  match: { label: "Match", icon: Check, color: GOOD_HEX },
  na: { label: "N/A", icon: Minus, color: "#55524C" },
};

export function ValueSection({
  pair,
  onChange,
}: {
  pair: PairId;
  onChange: (next: PairId) => void;
}) {
  const controlLabelId = useId();
  const rows = rowsForPair(pair);
  const config = PAIRS[pair];
  const delta = priceDelta(pair);
  const flagged = flaggedCount(pair);
  const applicable = applicableCount(pair);

  return (
    <section id="diff" className="py-20 lg:py-24" style={{ backgroundColor: "#F2EFE8" }}>
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10">
        <Reveal>
          <p className={`${EYEBROW} ${ACCENT_TEXT}`}>The diff ledger</p>
          <h2
            className="mt-3 max-w-[22ch] text-[clamp(1.75rem,1.2rem+2.4vw,2.75rem)] font-extrabold tracking-[-0.02em] text-[#15140F] [font-family:var(--font-display-grotesk)]"
          >
            Pick which two claims get compared
          </h2>
          <p className={`${PROSE_460} mt-3 text-[15px] font-normal leading-[1.6] ${MUTED_TEXT}`}>
            {config.description} Switching the pair below doesn&apos;t hide rows — it
            recomputes which ones count as a discrepancy.
          </p>
        </Reveal>

        <Reveal delay={0.05} className="mt-7">
          <p id={controlLabelId} className={`${CAPTION} ${MUTED_TEXT}`}>
            Compare
          </p>
          <div className="mt-2">
            <DiffControl value={pair} onChange={onChange} labelledBy={controlLabelId} />
          </div>
        </Reveal>

        <Reveal delay={0.08} className="mt-6">
          <div
            aria-live="polite"
            className="flex flex-col gap-4 rounded-[24px] border bg-white p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
            style={{ borderColor: "#E4DFD4" }}
          >
            <p className={`${PROSE_460} text-[15px] font-normal leading-[1.6] text-[#15140F]`}>
              {headlineFor(pair)}
            </p>
            <div className="flex shrink-0 gap-3">
              <div className="rounded-2xl px-4 py-2.5 text-center" style={{ backgroundColor: ACCENT_SOFT_HEX }}>
                <p className="text-[20px] font-extrabold tabular-nums tracking-[-0.02em] text-[#15140F]">
                  {delta === 0 ? "$0" : `${delta > 0 ? "" : "−"}$${Math.abs(delta).toLocaleString("en-US")}`}
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#55524C]">
                  price gap
                </p>
              </div>
              <div className="rounded-2xl px-4 py-2.5 text-center" style={{ backgroundColor: "#F2EFE8" }}>
                <p className="text-[20px] font-extrabold tabular-nums tracking-[-0.02em] text-[#15140F]">
                  {flagged}/{applicable}
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#55524C]">
                  rows flagged
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="mt-6 overflow-x-auto [contain:layout]">
          <table className="w-full table-fixed border-separate border-spacing-0 overflow-hidden rounded-[20px] border bg-white text-left" style={{ borderColor: "#E4DFD4" }}>
            <caption className={`${FIG_CAPTION} ${MUTED_TEXT} mb-2 text-left`}>
              Fig. 01 — {config.label}: {COLUMN_LABEL[config.left]} vs. {COLUMN_LABEL[config.right]},
              row by row.
            </caption>
            <colgroup>
              <col style={{ width: "18%" }} />
              <col style={{ width: "33%" }} />
              <col style={{ width: "33%" }} />
              <col style={{ width: "16%" }} />
            </colgroup>
            <thead>
              <tr>
                <th scope="col" className="border-b px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#55524C] sm:px-4" style={{ borderColor: "#E4DFD4" }}>
                  Detail
                </th>
                <th scope="col" className="border-b px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#55524C] sm:px-4" style={{ borderColor: "#E4DFD4" }}>
                  {COLUMN_LABEL[config.left]}
                </th>
                <th scope="col" className="border-b px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#55524C] sm:px-4" style={{ borderColor: "#E4DFD4" }}>
                  {COLUMN_LABEL[config.right]}
                </th>
                <th scope="col" className="border-b px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#55524C] sm:px-4" style={{ borderColor: "#E4DFD4" }}>
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => {
                const meta = STATUS_META[row.status];
                const Icon = meta.icon;
                const last = i === rows.length - 1;
                return (
                  <tr key={row.id}>
                    <th
                      scope="row"
                      className={`break-words px-2 py-3.5 text-[12px] font-semibold text-[#15140F] sm:px-4 sm:text-[13px] ${last ? "" : "border-b"}`}
                      style={{ borderColor: "#E4DFD4" }}
                    >
                      {row.label}
                    </th>
                    <td className={`break-words px-2 py-3.5 text-[12px] font-normal leading-[1.5] text-[#15140F] sm:px-4 sm:text-[13px] ${last ? "" : "border-b"}`} style={{ borderColor: "#E4DFD4" }}>
                      {row.leftValue}
                    </td>
                    <td className={`break-words px-2 py-3.5 text-[12px] font-normal leading-[1.5] text-[#15140F] sm:px-4 sm:text-[13px] ${last ? "" : "border-b"}`} style={{ borderColor: "#E4DFD4" }}>
                      {row.rightValue}
                    </td>
                    <td className={`px-3 py-3.5 sm:px-4 ${last ? "" : "border-b"}`} style={{ borderColor: "#E4DFD4" }}>
                      <span className="inline-flex items-center gap-1 text-[12px] font-semibold" style={{ color: meta.color }}>
                        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {meta.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Reveal>
      </div>
    </section>
  );
}
