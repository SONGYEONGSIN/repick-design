"use client";

import { useState } from "react";
import { Flag, PackageSearch } from "lucide-react";
import {
  SKUS,
  STATUS_LABEL,
  type Sku,
  available,
  daysOfCover,
  formatDate,
  onHand,
  status,
  units,
  weeklyTrend,
} from "./data";
import { ACCENT_SOLID, Card, StatusBadge, Tag } from "./ui";
import { FOCUS_RING } from "./focus";
import TrendChart from "./TrendChart";
import LocationTable from "./LocationTable";
import VendorPanel from "./VendorPanel";
import ActivityLog from "./ActivityLog";

const WEEK_LABELS = ["W-6", "W-5", "W-4", "W-3", "W-2", "W-1", "This week"];

/**
 * The pin axis.
 *
 * `sku` here is resolved from `pinnedSkuId` one level up in `ShelfpointClient` and is the ONLY
 * thing that changes what this whole pane shows at the top level — a deliberate, persistent
 * "pin" set by clicking a row in `SkuQueue`. Everything below the header (`TrendChart`,
 * `LocationTable`) additionally owns its own fully independent, ephemeral hover/focus state
 * that never reaches back up to `pinnedSkuId` or this component — see the comments in those
 * two files for the actual `useState` calls that make that true.
 */
export default function SkuDetail({ sku, onPin }: { sku: Sku | null; onPin: (id: string) => void }) {
  if (!sku) return <EmptyState onPin={onPin} />;

  return <SkuDetailFilled key={sku.id} sku={sku} />;
}

function EmptyState({ onPin }: { onPin: (id: string) => void }) {
  const suggestions = SKUS.filter((s) => status(s) === "stockout" || status(s) === "low")
    .sort((a, b) => available(a) - available(b))
    .slice(0, 3);

  return (
    <Card className="flex h-full min-h-[420px] flex-col items-center justify-center gap-4 text-center lg:h-[760px]">
      <span className="flex size-12 items-center justify-center rounded-full bg-rose-400/15 text-rose-300">
        <PackageSearch aria-hidden="true" className="size-6" />
      </span>
      <div>
        <h2 className="text-base font-semibold text-zinc-50">No SKU selected</h2>
        <p className="mx-auto mt-1.5 max-w-sm text-sm font-normal text-zinc-400">
          Select a SKU from the queue on the left to see its full stock detail, trend, and reorder status. A few that need attention right now:
        </p>
      </div>
      <div className="flex max-w-sm flex-wrap items-center justify-center gap-2">
        {suggestions.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => onPin(s.id)}
            className={`${FOCUS_RING} flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm font-normal text-zinc-200 hover:bg-white/10`}
          >
            <span className="font-medium tabular-nums text-zinc-400">{s.code}</span>
            {s.name}
          </button>
        ))}
      </div>
    </Card>
  );
}

function SkuDetailFilled({ sku }: { sku: Sku }) {
  const [flagged, setFlagged] = useState(false);
  const stockStatus = status(sku);
  const avail = available(sku);
  const trend = weeklyTrend(sku);

  const stats = [
    { label: "On hand", value: units(onHand(sku)) },
    { label: "Allocated", value: units(sku.allocated) },
    { label: "Available", value: units(avail) },
    { label: "Days of cover", value: `${daysOfCover(sku)}d` },
  ];

  return (
    <div className="flex min-w-0 flex-col gap-4 lg:h-[760px] lg:overflow-y-auto lg:pr-1">
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-normal tabular-nums text-zinc-400">{sku.code}</p>
            <h2 className="mt-0.5 text-lg font-semibold text-zinc-50">{sku.name}</h2>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <StatusBadge stockStatus={stockStatus} label={STATUS_LABEL[stockStatus]} />
              <Tag label={sku.category} />
            </div>
          </div>
          <button
            type="button"
            onClick={() => setFlagged(true)}
            disabled={flagged}
            aria-disabled={flagged}
            className={`${flagged ? "border border-white/10 bg-white/5 text-zinc-400" : ACCENT_SOLID} ${FOCUS_RING} flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-sm font-medium`}
          >
            <Flag aria-hidden="true" className="size-3.5 shrink-0" />
            {flagged ? "Flagged for review" : "Flag for reorder review"}
          </button>
        </div>

        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="min-w-0 rounded-lg border border-white/10 bg-white/5 px-3 py-2.5">
              <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">{s.label}</dt>
              <dd className="mt-1 whitespace-nowrap text-xl font-semibold tabular-nums text-zinc-50">{s.value}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-3 text-xs font-normal text-zinc-400">Last cycle count {formatDate(sku.lastCycleCountIso)}.</p>
      </Card>

      <Card>
        <h3 className="mb-1 text-sm font-semibold text-zinc-50">Stock trend, last 7 weeks</h3>
        <TrendChart values={trend} weekLabels={WEEK_LABELS} />
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="min-w-0">
          <h3 className="mb-3 text-sm font-semibold text-zinc-50">Location breakdown</h3>
          <LocationTable sku={sku} />
        </Card>
        <div className="flex min-w-0 flex-col gap-4">
          <VendorPanel sku={sku} />
          <ActivityLog sku={sku} />
        </div>
      </div>
    </div>
  );
}
