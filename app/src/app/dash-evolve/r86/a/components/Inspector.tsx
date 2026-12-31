"use client";

import { useState } from "react";
import { ArrowUpRight, ArrowDownRight, Ban, RotateCcw, Tag, Clock3, Store, Info } from "lucide-react";
import { FOCUS_RING, GradeBadge, ChannelBadge, ExcludedBadge, Meter, Sparkline } from "./ui";
import { formatUSD, formatDays, GRADE_META, type Comp } from "../lib/data";

export function Inspector({
  comp,
  floorPrice,
  onExclude,
  onRestore,
}: {
  comp: Comp | null;
  floorPrice: number;
  onExclude: (id: string) => void;
  onRestore: (id: string) => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const [confirmingForId, setConfirmingForId] = useState<string | null>(null);

  if (comp?.id !== confirmingForId && confirming) {
    setConfirming(false);
  }
  if (comp?.id !== confirmingForId) {
    setConfirmingForId(comp?.id ?? null);
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 border-b border-zinc-200 p-3">
        <h2 className="px-1 text-sm font-semibold text-zinc-900">Comp detail</h2>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {!comp ? (
          <p className="text-sm font-normal text-zinc-500">Select a comp from the listings or the chart to inspect it here.</p>
        ) : (
          <div className="flex flex-col gap-5">
            <div>
              {comp.excluded && <ExcludedBadge className="mb-2" />}
              <p className="text-base font-semibold leading-snug text-zinc-900">{comp.title}</p>
              <p className="mt-0.5 flex items-center gap-1 text-xs font-normal text-zinc-500">
                <Tag className="h-3 w-3 shrink-0" aria-hidden="true" />
                {comp.sku}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <GradeBadge grade={comp.grade} />
                <ChannelBadge channel={comp.channel} />
              </div>
            </div>

            <div>
              <p className="text-2xl font-semibold tabular-nums text-zinc-900">{formatUSD(comp.price)}</p>
              <PriceDelta price={comp.price} floorPrice={floorPrice} />
            </div>

            <dl className="flex flex-col gap-2.5 border-t border-zinc-100 pt-4">
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-zinc-500">
                  <Clock3 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Days on market
                </dt>
                <dd className="whitespace-nowrap text-sm font-medium tabular-nums text-zinc-900">{formatDays(comp.daysOnMarket)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-zinc-500">
                  <Store className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  Channel
                </dt>
                <dd className="whitespace-nowrap text-sm font-medium text-zinc-900">{comp.channel}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-xs font-medium text-zinc-500">Seller rating</dt>
                <dd className="w-28">
                  <Meter pct={comp.sellerRatingPct} label={`Seller rating ${comp.sellerRatingPct}%`} />
                </dd>
              </div>
            </dl>

            <div className="border-t border-zinc-100 pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Condition notes</h3>
              <p className="mt-1.5 text-sm font-normal leading-relaxed text-zinc-700">{comp.listingNote ?? GRADE_META[comp.grade].description}</p>
            </div>

            <div className="border-t border-zinc-100 pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Category trend</h3>
              <div className="mt-2">
                <Sparkline />
              </div>
              <p className="mt-1 text-[11px] font-normal text-zinc-500">8-week trailing average sale price for this category</p>
            </div>

            <div className="border-t border-zinc-100 pt-4">
              {comp.excluded ? (
                <button
                  type="button"
                  onClick={() => onRestore(comp.id)}
                  className={`flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-zinc-200 text-sm font-medium text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
                >
                  <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Restore to floor calc
                </button>
              ) : confirming ? (
                <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3">
                  <p className="flex items-start gap-1.5 text-xs font-normal text-zinc-600">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    Exclude this comp from the floor calculation? It stays visible in the comp listings panel and can be restored any time.
                  </p>
                  <div className="mt-2.5 flex items-center justify-end gap-2">
                    <button type="button" onClick={() => setConfirming(false)} className={`flex h-8 items-center rounded-lg px-3 text-xs font-medium text-zinc-600 hover:bg-zinc-100 ${FOCUS_RING}`}>
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onExclude(comp.id);
                        setConfirming(false);
                      }}
                      className={`flex h-8 items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3 text-xs font-semibold text-zinc-900 hover:bg-zinc-100 ${FOCUS_RING}`}
                    >
                      <Ban className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      Exclude comp
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirming(true)}
                  className={`flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-zinc-200 text-sm font-medium text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
                >
                  <Ban className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Exclude from floor calc
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function PriceDelta({ price, floorPrice }: { price: number; floorPrice: number }) {
  const delta = price - floorPrice;
  if (delta === 0) {
    return <p className="mt-1 text-xs font-medium text-zinc-500">At the category floor</p>;
  }
  const above = delta > 0;
  const Icon = above ? ArrowUpRight : ArrowDownRight;
  return (
    <p className="mt-1 flex items-center gap-1 text-xs font-medium text-zinc-600">
      <Icon className="h-3.5 w-3.5 shrink-0 text-indigo-600" aria-hidden="true" />
      <span className="tabular-nums">{formatUSD(Math.abs(delta))}</span>
      {above ? "above floor" : "below floor"}
    </p>
  );
}
