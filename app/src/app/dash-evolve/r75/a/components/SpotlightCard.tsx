import { ArrowDownRight, ArrowUpRight, Minus, Sparkles } from "lucide-react";
import type { ExperimentData } from "../lib/data";
import { computeDelta, currencyFormatter, signed } from "../lib/data";
import StatusBadge from "./Badge";

type Props = {
  experiment: ExperimentData;
};

/**
 * Driven ONLY by a row click in the experiment log table below (see `spotlightId` in page.tsx).
 * This is a deliberately separate, narrowly-scoped reaction: picking a log row updates this one
 * card and nothing else — it never touches the two comparison panes, the shared comparison-target
 * selector, or either pane's chart/hover state.
 */
export default function SpotlightCard({ experiment }: Props) {
  const delta = computeDelta(experiment);
  const lift = delta.ratePct;
  const LiftIcon = lift > 0.05 ? ArrowUpRight : lift < -0.05 ? ArrowDownRight : Minus;
  const liftTone = lift > 0.05 ? "text-emerald-700" : lift < -0.05 ? "text-rose-700" : "text-zinc-600";

  return (
    <div className="flex h-full min-w-0 flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-zinc-500">
        <Sparkles className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
        Spotlight
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-bold text-zinc-900">{experiment.meta.name}</p>
        <p className="mt-0.5 line-clamp-2 text-xs font-normal text-zinc-600">{experiment.meta.hypothesis}</p>
      </div>
      <div className="flex items-center gap-2">
        <StatusBadge status={experiment.meta.status} />
        <span className="truncate text-xs font-normal text-zinc-500">{experiment.meta.owner}</span>
      </div>
      <div className="mt-auto grid grid-cols-2 gap-2 border-t border-zinc-100 pt-3">
        <div>
          <p className="text-xs font-medium text-zinc-500">Conv. rate lift</p>
          <p className={`flex items-center gap-1 text-base font-bold tabular-nums ${liftTone}`}>
            <LiftIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {signed(lift, 1)}%
          </p>
        </div>
        <div>
          <p className="text-xs font-medium text-zinc-500">Revenue / visitor delta</p>
          <p className={`text-base font-bold tabular-nums ${delta.revenue >= 0 ? "text-emerald-700" : "text-rose-700"}`}>
            {delta.revenue >= 0 ? "+" : "-"}
            {currencyFormatter.format(Math.abs(delta.revenue))}
          </p>
        </div>
      </div>
    </div>
  );
}
