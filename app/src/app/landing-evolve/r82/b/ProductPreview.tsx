"use client";

import { useState } from "react";
import Image from "next/image";
import { BadgeCheck, ShieldCheck, Sparkles } from "lucide-react";
import { Reveal } from "./Reveal";
import {
  budgetFinds,
  discountPct,
  formatUSD,
  topMatches,
  unsplash,
  verifiedOnlyTop,
  type Listing,
} from "./data";
import { ACCENT, ACCENT_TEXT, BORDER, FOCUS_RING, FOCUS_RING_ON_ACCENT, INK, MUTED, ON_ACCENT_INK } from "./tokens";

type Lane = { id: string; label: string; items: Listing[] };

function buildLanes(): Lane[] {
  const top = topMatches(3);
  const excludeIds = top.map((l) => l.id);
  return [
    { id: "top", label: "Top matches", items: top },
    { id: "budget", label: "Budget finds under $150", items: budgetFinds(3) },
    { id: "verified", label: "Verified only", items: verifiedOnlyTop(excludeIds, 3) },
  ];
}

const LANES = buildLanes();

function ItemCard({ item }: { item: Listing }) {
  const discount = discountPct(item);
  return (
    <div className="flex h-full flex-col gap-3 rounded-2xl border p-4" style={{ borderColor: BORDER, backgroundColor: "#FFFFFF" }}>
      {/* Fixed aspect-ratio + reserved background color before the image loads. Badges live in a
          row below the photo — never overlaid on top of it. */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl" style={{ backgroundColor: "#ECECE9" }}>
        <Image
          src={unsplash(item.photoId, 480)}
          alt={item.imageAlt}
          fill
          sizes="(min-width: 1024px) 320px, (min-width: 640px) 45vw, 90vw"
          className="object-cover"
        />
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-[15px] font-bold" style={{ color: INK }}>
          {item.name}
        </p>
        <p className="text-[13px] font-normal leading-[1.5]" style={{ color: MUTED }}>
          {item.aiReason}
        </p>
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-1.5">
        <span
          className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums"
          style={{ backgroundColor: ACCENT, color: ON_ACCENT_INK }}
        >
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          {item.matchPct}% match
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold" style={{ borderColor: BORDER, color: INK }}>
          <BadgeCheck className="h-3 w-3" aria-hidden="true" style={{ color: ACCENT_TEXT }} />
          Grade {item.grade}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold" style={{ borderColor: BORDER, color: INK }}>
          <ShieldCheck className="h-3 w-3" aria-hidden="true" style={{ color: ACCENT_TEXT }} />
          {item.verified ? "Verified" : "Self-reported"}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold tabular-nums" style={{ borderColor: BORDER, color: INK }}>
          &minus;{discount}% off retail
        </span>
      </div>
      <p className="text-[14px] font-bold tabular-nums" style={{ color: INK }}>
        <span className="font-semibold line-through" style={{ color: MUTED }}>
          {formatUSD(item.priceOriginal)}
        </span>{" "}
        {formatUSD(item.priceNow)}
      </p>
    </div>
  );
}

export function ProductPreview() {
  const [laneId, setLaneId] = useState<string>(LANES[0].id);
  const lane = LANES.find((l) => l.id === laneId) ?? LANES[0];

  return (
    <section id="preview" className="py-20 lg:py-24">
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8 lg:px-12">
        <Reveal>
          <p className="text-[12px] font-semibold uppercase tracking-[0.28em]" style={{ color: ACCENT_TEXT }}>
            Recently repicked
          </p>
          <h2
            style={{ color: INK }}
            className="[font-family:var(--font-display-grotesk)] mt-3 max-w-[22ch] text-[clamp(1.6rem,1.15rem+2.2vw,2.5rem)] font-bold tracking-[-0.02em]"
          >
            Every listing earns its own tags.
          </h2>
        </Reveal>

        <div role="tablist" aria-label="Listing lane" className="mt-7 inline-flex flex-wrap gap-1 rounded-full border p-1" style={{ borderColor: BORDER }}>
          {LANES.map((l) => {
            const selected = l.id === laneId;
            return (
              <button
                key={l.id}
                type="button"
                role="tab"
                id={`lane-tab-${l.id}`}
                aria-selected={selected}
                aria-controls={`lane-panel-${l.id}`}
                onClick={() => setLaneId(l.id)}
                className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-colors duration-150 ease-out motion-reduce:transition-none ${selected ? FOCUS_RING_ON_ACCENT : FOCUS_RING}`}
                style={selected ? { backgroundColor: ACCENT, color: ON_ACCENT_INK } : { color: MUTED }}
              >
                {l.label}
              </button>
            );
          })}
        </div>

        <div
          id={`lane-panel-${lane.id}`}
          role="tabpanel"
          aria-labelledby={`lane-tab-${lane.id}`}
          className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {lane.items.map((item, i) => (
            <Reveal key={item.id} className="h-full min-w-0" delay={i * 0.06}>
              <ItemCard item={item} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
