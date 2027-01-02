"use client";

import { useState, type DragEvent } from "react";
import {
  Check,
  CircleX,
  Gauge,
  Percent,
  Scale,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import {
  BUCKETS,
  BUCKET_COPY,
  LISTINGS,
  bucketStats,
  discountPct,
  itemsInBucket,
  type Bucket,
  type Listing,
} from "./data";
import { FOCUS_RING } from "./tokens";

const BUCKET_ICON: Record<Bucket, typeof Scale> = {
  pass: CircleX,
  consider: Scale,
  buy: Check,
};

/**
 * The Triage device: six fixed listings, three buckets, one assignment map. Every card can move
 * between buckets either by drag (pointer) or by the three move-buttons on the card (keyboard).
 * The footer under each bucket is recomputed straight from `bucketStats` on every render — there
 * is no cached total anywhere, so moving one card updates three footers in the same tick.
 */
export function TriageBoard({
  assignment,
  onMove,
}: {
  assignment: Record<string, Bucket>;
  onMove: (id: string, bucket: Bucket) => void;
}) {
  const [dragOver, setDragOver] = useState<Bucket | null>(null);

  function handleDrop(e: DragEvent<HTMLDivElement>, bucket: Bucket) {
    e.preventDefault();
    setDragOver(null);
    const id = e.dataTransfer.getData("text/plain");
    if (LISTINGS.some((item) => item.id === id)) onMove(id, bucket);
  }

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {BUCKETS.map((bucket) => {
        const items = itemsInBucket(assignment, bucket);
        const stats = bucketStats(items);
        const Icon = BUCKET_ICON[bucket];
        const isOver = dragOver === bucket;
        return (
          <div key={bucket} className="min-w-0">
            <div className="flex items-center gap-2">
              <Icon className="size-4 shrink-0 text-[#B0A4F2]" aria-hidden />
              <p className="text-sm font-semibold text-white">{BUCKET_COPY[bucket].label}</p>
              <span className="tabular-nums text-xs text-[#A1A1AA]">({stats.count})</span>
            </div>
            <p className="mt-0.5 text-xs text-[#A1A1AA]">{BUCKET_COPY[bucket].blurb}</p>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                if (dragOver !== bucket) setDragOver(bucket);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragOver(null);
              }}
              onDrop={(e) => handleDrop(e, bucket)}
              className={`mt-3 max-h-[22rem] min-h-[6rem] space-y-2 overflow-y-auto rounded-[8px] border p-2 transition-colors motion-reduce:transition-none ${
                isOver ? "border-[#6F4FE8] bg-[#1C1424]" : "border-white/10 bg-[#0F0F14]"
              }`}
            >
              <ul className="space-y-2">
                {items.map((item) => (
                  <li key={item.id}>
                    <TriageCard item={item} currentBucket={bucket} onMove={onMove} />
                  </li>
                ))}
              </ul>
              {items.length === 0 && (
                <p className="px-1 py-3 text-center text-xs text-[#A1A1AA]">
                  Nothing here yet — drag a card in, or use its move buttons.
                </p>
              )}
            </div>

            <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-white/10 pt-3">
              <div>
                <dt className="flex items-center gap-1 text-[10px] tracking-[0.12em] text-[#A1A1AA] uppercase">
                  <Gauge className="size-3 shrink-0" aria-hidden /> Match
                </dt>
                <dd className="tabular-nums text-sm font-semibold text-white">
                  {stats.count === 0 ? "—" : `${stats.avgMatch}%`}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1 text-[10px] tracking-[0.12em] text-[#A1A1AA] uppercase">
                  <Percent className="size-3 shrink-0" aria-hidden /> Save
                </dt>
                <dd className="tabular-nums text-sm font-semibold text-white">
                  {stats.count === 0 ? "—" : `${stats.avgDiscount}%`}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] tracking-[0.12em] text-[#A1A1AA] uppercase">Grade</dt>
                <dd className="tabular-nums text-sm font-semibold text-white">{stats.avgGrade}</dd>
              </div>
            </dl>
          </div>
        );
      })}
    </div>
  );
}

function TriageCard({
  item,
  currentBucket,
  onMove,
}: {
  item: Listing;
  currentBucket: Bucket;
  onMove: (id: string, bucket: Bucket) => void;
}) {
  const Icon = item.icon;
  const off = discountPct(item);

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", item.id);
        e.dataTransfer.effectAllowed = "move";
      }}
      className="min-w-0 cursor-grab rounded-[6px] border border-white/10 bg-[#16161C] p-3 active:cursor-grabbing"
    >
      <div className="flex items-start gap-2">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-[4px] bg-[#1C1C24]">
          <Icon className="size-4 text-[#B0A4F2]" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">{item.name}</p>
          <p className="truncate text-xs text-[#A1A1AA]">{item.category}</p>
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <span className="tabular-nums inline-flex items-center gap-1 rounded-[3px] border border-white/15 px-1.5 py-0.5 text-[11px] text-[#D4D4D8]">
          <Gauge className="size-3 text-[#B0A4F2]" aria-hidden />
          {item.matchPct}% match
        </span>
        <span className="inline-flex items-center rounded-[3px] bg-[#6F4FE8] px-1.5 py-0.5 text-[11px] font-semibold text-white">
          Grade {item.grade}
        </span>
        <span className="inline-flex items-center gap-1 text-[11px] text-[#A1A1AA]">
          {item.verified ? (
            <ShieldCheck className="size-3 text-[#B0A4F2]" aria-hidden />
          ) : (
            <ShieldAlert className="size-3 text-[#A1A1AA]" aria-hidden />
          )}
          {item.verified ? "Verified" : "Unverified"}
        </span>
        <span className="tabular-nums inline-flex items-center gap-1 rounded-[3px] border border-[#6F4FE8]/50 px-1.5 py-0.5 text-[11px] text-[#B0A4F2]">
          <Percent className="size-3" aria-hidden />
          {off}% off
        </span>
      </div>

      <p className="mt-2 flex items-baseline gap-2">
        <span className="tabular-nums text-xs text-[#A1A1AA] line-through">${item.basePrice}</span>
        <span className="tabular-nums text-sm font-semibold text-white">${item.salePrice}</span>
      </p>

      <div
        role="group"
        aria-label={`Move ${item.name} between buckets`}
        className="mt-2 grid grid-cols-3 gap-1"
      >
        {BUCKETS.map((bucket) => {
          const active = currentBucket === bucket;
          return (
            <button
              key={bucket}
              type="button"
              onClick={() => onMove(item.id, bucket)}
              aria-pressed={active}
              className={`min-h-[28px] rounded-[4px] border px-1 py-1.5 text-[11px] font-semibold transition-colors motion-reduce:transition-none ${FOCUS_RING} ${
                active
                  ? "border-[#6F4FE8] bg-[#6F4FE8] text-white"
                  : "border-white/15 text-[#D4D4D8] hover:border-white/35"
              }`}
            >
              {BUCKET_COPY[bucket].label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
