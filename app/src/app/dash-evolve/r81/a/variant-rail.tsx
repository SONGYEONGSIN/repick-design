"use client";

import { ArrowDown, ArrowUp, Minus } from "lucide-react";
import { computeVariantStats, deltaVsBaselinePts, type ScoringVariant } from "./data";
import { StageChip } from "./ui/badge";
import { ProgressBar } from "./ui/progress";
import { Sparkline } from "./ui/sparkline";

/**
 * Left content rail — the "watchlist" of the 3-pane market console. Clicking
 * a row sets the page's single focus pointer (`focusedVariantId`, owned by
 * the parent), the broad navigation axis: it swaps which variant the center
 * chart and the right-pane ruling feed are both looking at. This is
 * deliberately the ONLY thing a rail click touches — it never reaches into
 * the chart's own hover state or the feed's row-hover trace highlight, which
 * are separate variables altogether (see score-chart.tsx / verdict-panel.tsx).
 */
export function VariantRail({
  variants,
  focusedId,
  onFocus,
}: {
  variants: ScoringVariant[];
  focusedId: string;
  onFocus: (id: string) => void;
}) {
  return (
    <div className="flex h-full w-full flex-col lg:w-[228px] lg:shrink-0 lg:border-r lg:border-zinc-200 2xl:w-[272px]">
      <div className="flex h-11 shrink-0 items-center justify-between border-b border-zinc-200 px-4">
        <h2 className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
          Scoring variants <span className="tabular-nums text-zinc-500">({variants.length})</span>
        </h2>
      </div>
      <ul className="min-h-0 flex-1 divide-y divide-zinc-100 overflow-y-auto" aria-label="Scoring variants">
        {variants.map((v) => (
          <RailRow key={v.id} variant={v} focused={v.id === focusedId} onFocus={onFocus} />
        ))}
      </ul>
    </div>
  );
}

function RailRow({
  variant,
  focused,
  onFocus,
}: {
  variant: ScoringVariant;
  focused: boolean;
  onFocus: (id: string) => void;
}) {
  const stats = computeVariantStats(variant);
  const delta = deltaVsBaselinePts(variant);
  const DeltaIcon = delta > 0 ? ArrowUp : delta < 0 ? ArrowDown : Minus;
  // Color-contrast fix: text-emerald-600/text-rose-600 measure 3.65:1 / 4.34:1
  // on this card's own backgrounds (white / zinc-50 hover), below the 4.5:1 AA
  // floor — darkened to the -700 step, which clears 4.5:1 on every background
  // this text can sit on. The neutral (delta===0) case stays tied to the
  // row's own background: zinc-500 passes on white/zinc-50 (4.5-plus) but
  // drops to 4.39:1 on the focused row's bg-rose-50 tint, so it follows the
  // page-brief-core muted-on-tinted-surface floor (zinc-600) only there.
  const deltaTone = delta > 0 ? "text-emerald-700" : delta < 0 ? "text-rose-700" : focused ? "text-zinc-600" : "text-zinc-500";
  const mutedTone = focused ? "text-zinc-600" : "text-zinc-500";

  return (
    <li>
      <button
        type="button"
        onClick={() => onFocus(variant.id)}
        aria-pressed={focused}
        className={`block w-full border-l-2 px-4 py-2.5 text-left transition-colors focus-visible:outline-2 -outline-offset-2 outline-rose-600 ${
          focused ? "border-l-rose-600 bg-rose-50" : "border-l-transparent hover:bg-zinc-50"
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="min-w-0 truncate font-[var(--font-display-mono)] text-[13px] font-medium text-zinc-900">
            {variant.label}
          </span>
          <Sparkline values={variant.trend} width={44} height={16} stroke={focused ? "#e11d48" : "#a1a1aa"} />
        </div>
        <p className={`mt-0.5 truncate text-[11px] ${mutedTone}`}>{variant.scope}</p>
        <div className="mt-2 flex items-center justify-between gap-2">
          <StageChip stage={variant.stage} />
          <span className={`inline-flex items-center gap-0.5 text-[11px] font-medium tabular-nums ${deltaTone}`}>
            <DeltaIcon className="size-3" aria-hidden="true" />
            {delta === 0 ? "baseline" : `${delta > 0 ? "+" : ""}${delta.toFixed(1)} pts`}
          </span>
        </div>
        <div className="mt-2 flex items-center gap-2">
          <ProgressBar pct={variant.trafficSharePct} tone="rose" label={`${variant.trafficSharePct}% of live traffic`} />
          <span className={`shrink-0 whitespace-nowrap text-[11px] tabular-nums ${mutedTone}`}>{variant.trafficSharePct}% traffic</span>
        </div>
        <p className={`mt-1.5 text-[11px] tabular-nums ${mutedTone}`}>
          {stats.rulingCount.toLocaleString("en-US")} rulings
        </p>
      </button>
    </li>
  );
}
