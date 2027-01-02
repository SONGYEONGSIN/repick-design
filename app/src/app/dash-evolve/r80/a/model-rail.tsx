"use client";

import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { computeModelStats, deltaVsBaselinePts, type ModelEntity } from "./data";
import { StatusBadge } from "./ui/badge";
import { ProgressBar } from "./ui/progress";
import { Sparkline } from "./ui/sparkline";

/**
 * Left content rail — the "watchlist" of the 3-pane market console. Clicking a
 * row sets the page's single pin (`pinnedModelId`, owned by the parent), the
 * broad navigation axis: it swaps which model the center chart and the
 * right-pane feed are both looking at. This is deliberately the ONLY thing a
 * rail click touches — it never reaches into the chart's own hover state or
 * the feed's row-hover highlight, which are separate variables altogether
 * (see model-chart.tsx / decision-panel.tsx).
 */
export function ModelRail({
  models,
  pinnedId,
  onPin,
}: {
  models: ModelEntity[];
  pinnedId: string;
  onPin: (id: string) => void;
}) {
  return (
    <div className="flex h-full w-full flex-col lg:w-[228px] lg:shrink-0 lg:border-r lg:border-white/10 2xl:w-[272px]">
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-white/10 px-4">
        <h2 className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
          Match models <span className="tabular-nums text-zinc-400">({models.length})</span>
        </h2>
      </div>
      <ul className="min-h-0 flex-1 divide-y divide-white/5 overflow-y-auto" aria-label="Model variants">
        {models.map((m) => (
          <RailRow key={m.id} model={m} pinned={m.id === pinnedId} onPin={onPin} />
        ))}
      </ul>
    </div>
  );
}

function RailRow({
  model,
  pinned,
  onPin,
}: {
  model: ModelEntity;
  pinned: boolean;
  onPin: (id: string) => void;
}) {
  const stats = computeModelStats(model);
  const delta = deltaVsBaselinePts(model);
  const DeltaIcon = delta > 0 ? ArrowUp : delta < 0 ? ArrowDown : Minus;
  const deltaTone = delta > 0 ? "text-emerald-400" : delta < 0 ? "text-rose-400" : "text-zinc-400";

  return (
    <li>
      <button
        type="button"
        onClick={() => onPin(model.id)}
        aria-pressed={pinned}
        className={`block w-full border-l-2 px-4 py-2.5 text-left transition-colors focus-visible:outline-2 -outline-offset-2 outline-rose-400 ${
          pinned ? "border-l-rose-500 bg-rose-500/[0.07]" : "border-l-transparent hover:bg-white/[0.03]"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="min-w-0 truncate font-[var(--font-display-mono)] text-[13px] font-medium text-zinc-50">
            {model.label}
          </span>
          <Sparkline values={model.sparkline} width={44} height={16} stroke={pinned ? "#fb7185" : "#71717a"} />
        </div>
        <p className="mt-0.5 truncate text-[11px] text-zinc-400">{model.scope}</p>
        <div className="mt-2 flex items-center justify-between gap-2">
          <StatusBadge status={model.status} />
          <span className={`inline-flex items-center gap-0.5 text-[11px] font-medium tabular-nums ${deltaTone}`}>
            <DeltaIcon className="size-3" aria-hidden="true" />
            {delta === 0 ? "baseline" : `${delta > 0 ? "+" : ""}${delta.toFixed(1)} pts`}
          </span>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <ProgressBar pct={model.trafficSharePct} tone="rose" label={`${model.trafficSharePct}% of live traffic`} />
          <span className="shrink-0 whitespace-nowrap text-[11px] tabular-nums text-zinc-400">{model.trafficSharePct}% traffic</span>
        </div>
        <p className="mt-1.5 text-[11px] tabular-nums text-zinc-400">
          {stats.decisionCount.toLocaleString("en-US")} decisions
        </p>
      </button>
    </li>
  );
}
