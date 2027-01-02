"use client";

import { useRef, useState } from "react";
import { Workflow } from "lucide-react";
import {
  HUB_LABEL,
  PERIOD_LABEL,
  PERIOD_FULL_LABEL,
  REAL_HUBS,
  STAGE_LABEL,
  STAGE_ORDER,
  listedTrendForHub,
  stageValuesForHub,
  type HubId,
  type Period,
} from "./data";
import { formatInt, formatSignedPct } from "./format";
import { FOCUS, SegmentedControl, Sparkline, TrendTag, Tile, TileHead } from "./ui";

const PERIOD_OPTIONS: { value: Period; label: string }[] = (["today", "7d", "30d"] as Period[]).map((p) => ({
  value: p,
  label: PERIOD_LABEL[p],
}));

export function HeroThroughputCard({
  hub,
  period,
  onPeriodChange,
}: {
  hub: HubId;
  period: Period;
  onPeriodChange: (p: Period) => void;
}) {
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const btnRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const values = stageValuesForHub(period, hub);
  const max = Math.max(...STAGE_ORDER.map((s) => values[s]));
  const trend = listedTrendForHub(hub);
  const listedToday = trend[trend.length - 1];
  const prev = trend[trend.length - 2];
  const dayChangePct = Math.round(((listedToday - prev) / prev) * 1000) / 10;
  const conversionPct = Math.round((values.listed / values.intake) * 1000) / 10;

  function moveFocus(from: number, dir: 1 | -1) {
    const next = Math.max(0, Math.min(STAGE_ORDER.length - 1, from + dir));
    btnRefs.current[next]?.focus();
    setHoverIndex(next);
  }

  return (
    <Tile spanClass="lg:col-span-7 lg:row-span-2" labelledBy="hero-throughput-title" id="hero-throughput">
      <TileHead
        icon={<Workflow className="h-3.5 w-3.5" aria-hidden="true" />}
        title="Hub throughput — all stages"
        titleId="hero-throughput-title"
        trailing={<SegmentedControl options={PERIOD_OPTIONS} value={period} onChange={onPeriodChange} ariaLabel="Throughput period" />}
      />

      <div className="flex flex-1 flex-col gap-5 p-4 sm:p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
              Listed · {HUB_LABEL[hub]} · {PERIOD_FULL_LABEL[period]}
            </p>
            <p className="mt-1 text-[32px] leading-none font-semibold tabular-nums text-zinc-50">{formatInt(values.listed)}</p>
            <div className="mt-2 flex items-center gap-2">
              <TrendTag direction={dayChangePct >= 0 ? "up" : "down"} label={`${formatSignedPct(dayChangePct)} vs yesterday`} good={dayChangePct >= 0} />
              <span className="text-[12px] text-zinc-400">· {conversionPct}% intake-to-listed</span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">7-day trend</p>
            <div className="mt-1">
              <Sparkline values={trend} width={120} height={32} ariaLabel={`Listed items, last 7 days, ending at ${formatInt(listedToday)} today`} />
            </div>
          </div>
        </div>

        {/* Stage funnel — crosshair tooltip on hover/focus, keyboard navigable, values persistent below */}
        <div className="relative flex-1">
          <div
            className="relative flex h-32 gap-3 sm:gap-4"
            onKeyDown={(e) => {
              if (hoverIndex === null) return;
              if (e.key === "ArrowRight") {
                e.preventDefault();
                moveFocus(hoverIndex, 1);
              } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                moveFocus(hoverIndex, -1);
              }
            }}
          >
            {hoverIndex !== null && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 h-32 w-px bg-sky-400/40"
                style={{ left: `calc(${(hoverIndex + 0.5) * (100 / STAGE_ORDER.length)}% - 0.5px)` }}
              />
            )}
            {STAGE_ORDER.map((stage, i) => {
              const v = values[stage];
              const heightPct = Math.max(6, Math.round((v / max) * 100));
              const breakdown =
                hub === "all"
                  ? REAL_HUBS.map((h) => `${HUB_LABEL[h]} ${formatInt(stageValuesForHub(period, h)[stage])}`).join(", ")
                  : HUB_LABEL[hub];
              return (
                <div key={stage} className="relative flex h-full min-w-0 flex-1 flex-col items-end">
                  {hoverIndex === i && (
                    <div
                      role="status"
                      className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 w-max max-w-[11rem] -translate-x-1/2 rounded-lg border border-white/10 bg-zinc-800 px-2.5 py-1.5 text-[11px] text-zinc-200 shadow-lg shadow-black/40"
                    >
                      <p className="font-semibold text-zinc-50">
                        {STAGE_LABEL[stage]} · {formatInt(v)}
                      </p>
                      <p className="mt-0.5 text-zinc-400">{breakdown}</p>
                    </div>
                  )}
                  <button
                    type="button"
                    ref={(el) => {
                      btnRefs.current[i] = el;
                    }}
                    onMouseEnter={() => setHoverIndex(i)}
                    onMouseLeave={() => setHoverIndex((cur) => (cur === i ? null : cur))}
                    onFocus={() => setHoverIndex(i)}
                    onBlur={() => setHoverIndex((cur) => (cur === i ? null : cur))}
                    aria-label={`${STAGE_LABEL[stage]}, ${formatInt(v)} units, ${breakdown}`}
                    className={`w-full rounded-t-md transition-[height] motion-safe:duration-300 motion-reduce:transition-none ${FOCUS} ${
                      stage === "listed" ? "bg-sky-400" : "bg-sky-500/35"
                    }`}
                    style={{ height: `${heightPct}%` }}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex gap-3 sm:gap-4">
            {STAGE_ORDER.map((stage) => (
              <div key={stage} className="flex min-w-0 flex-1 flex-col items-center gap-0.5">
                <span className="text-[11px] font-medium tabular-nums text-zinc-300">{formatInt(values[stage])}</span>
                <span className="text-[10px] whitespace-nowrap text-zinc-400">{STAGE_LABEL[stage]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Tile>
  );
}
