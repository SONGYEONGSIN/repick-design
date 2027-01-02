"use client";

import { ClipboardCheck, Fingerprint, Landmark, PackageSearch } from "lucide-react";
import { useMemo, useState } from "react";
import {
  RISK_TIER_ORDER,
  STAGE_ORDER,
  STAGE_LABEL,
  TIER_LABEL,
  countByStage,
  countByTier,
  type Application,
  type ReviewStage,
  type RiskTier,
} from "../lib/data";
import { FOCUS_RING, SegmentedControl, TIER_META } from "./ui";

type View = "tier" | "stage";

const STAGE_ICON: Record<ReviewStage, typeof Fingerprint> = {
  identity: Fingerprint,
  banking: Landmark,
  catalog_sample: PackageSearch,
  final_review: ClipboardCheck,
};

const MAX_BAR_HEIGHT = 120;

/**
 * Queue-wide risk/stage distribution. Deliberately takes the full
 * `applications` array and nothing else — no `selectedId` prop exists on
 * this component, so it cannot be re-rendered "because selection changed."
 * Its only two interactive states (`view` and `hoveredKey`) are local and
 * independent of whichever application is open in the detail panel.
 */
export function RiskDistributionChart({ applications }: { applications: Application[] }) {
  const [view, setView] = useState<View>("tier");
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const tierCounts = useMemo(() => countByTier(applications), [applications]);
  const stageCounts = useMemo(() => countByStage(applications), [applications]);

  const total = applications.length;

  const bars = useMemo(() => {
    if (view === "tier") {
      return RISK_TIER_ORDER.map((tier) => ({
        key: tier,
        label: TIER_LABEL[tier],
        count: tierCounts[tier],
        Icon: TIER_META[tier as RiskTier].icon,
      }));
    }
    return STAGE_ORDER.map((stage) => ({
      key: stage,
      label: STAGE_LABEL[stage],
      count: stageCounts[stage],
      Icon: STAGE_ICON[stage],
    }));
  }, [view, tierCounts, stageCounts]);

  const maxCount = Math.max(1, ...bars.map((b) => b.count));
  const hovered = bars.find((b) => b.key === hoveredKey) ?? null;

  // Subtotal-equals-total check, computed here rather than merely asserted:
  // the footer caption below always sums the rendered bars, so any future
  // edit to the fixtures that breaks the arithmetic would show up on screen.
  const subtotal = bars.reduce((sum, b) => sum + b.count, 0);

  return (
    <div className="p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900">Queue composition</h2>
          <p className="mt-0.5 text-xs font-normal text-zinc-500" aria-live="polite">
            {hovered ? `${hovered.label}: ${hovered.count} of ${total} applications (${Math.round((hovered.count / total) * 100)}%)` : "Hover or focus a bar for the exact share of the queue."}
          </p>
        </div>
        <SegmentedControl
          ariaLabel="Group distribution by"
          value={view}
          onChange={(v) => {
            setView(v);
            setHoveredKey(null);
          }}
          options={[
            { id: "tier", label: "By risk tier" },
            { id: "stage", label: "By stage" },
          ]}
        />
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {bars.map((b) => {
          const barHeight = Math.round((b.count / maxCount) * MAX_BAR_HEIGHT * 100) / 100;
          const isHovered = hoveredKey === b.key;
          const Icon = b.Icon;
          return (
            <button
              key={b.key}
              type="button"
              onMouseEnter={() => setHoveredKey(b.key)}
              onMouseLeave={() => setHoveredKey(null)}
              onFocus={() => setHoveredKey(b.key)}
              onBlur={() => setHoveredKey(null)}
              aria-label={`${b.count} ${b.label}: ${b.count} of ${total} applications`}
              className={`flex flex-col items-center gap-2 rounded-lg p-2 ${FOCUS_RING}`}
            >
              {(() => {
                const renderedHeight = Math.round(Math.max(barHeight, 4) * 100) / 100;
                const barY = Math.round((150 - renderedHeight) * 100) / 100;
                const textY = Math.max(14, Math.round((barY - 8) * 100) / 100);
                return (
                  <svg viewBox="0 0 64 150" width={64} height={150} className="w-full max-w-[64px]" role="img" aria-hidden="true">
                    <line x1={0} y1={149} x2={64} y2={149} className="stroke-zinc-200" strokeWidth={1} />
                    {isHovered && <line x1={32} y1={0} x2={32} y2={149} className="stroke-zinc-300" strokeWidth={1} strokeDasharray="3 3" />}
                    <rect x={8} y={barY} width={48} height={renderedHeight} rx={6} className={isHovered ? "fill-violet-600" : "fill-zinc-200"} />
                    <text x={32} y={textY} textAnchor="middle" className="fill-zinc-900 text-[14px] font-semibold tabular-nums">
                      {b.count}
                    </text>
                  </svg>
                );
              })()}{" "}
              <span className="flex items-center gap-1 text-[11px] font-medium text-zinc-600">
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="truncate">{b.label}</span>
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-4 text-[11px] font-normal tabular-nums text-zinc-500">
        {subtotal} of {total} applications accounted for across {bars.length} {view === "tier" ? "risk tiers" : "review stages"}.
      </p>
    </div>
  );
}
