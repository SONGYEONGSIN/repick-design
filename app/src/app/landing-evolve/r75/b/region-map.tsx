"use client";

import { useRef } from "react";
import { Check, Gauge, Clock, TrendingUp } from "lucide-react";
import { AVG_DAYS_TO_SELL, HEX_CLIP, REGIONS, TOTAL_ITEMS_SOLD_30D, demandLabel, getRegion } from "./data";

type RegionMapProps = {
  selectedId: string;
  onSelect: (id: string) => void;
};

/**
 * The hero's proof device: seven fixed service regions laid out as a flat hexagon cluster — a
 * schematic diagram, not a geographic map tile. Each region is a real <button> (role="radio"
 * inside a radiogroup, roving tabindex, arrow-key operable), so the clipped hexagon underneath it
 * is decorative only — the clickable, focusable, labeled element is the button itself.
 */
export default function RegionMap({ selectedId, onSelect }: RegionMapProps) {
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const selected = getRegion(selectedId);
  const label = demandLabel(selected.demandScore);

  const moveFocus = (fromIndex: number, delta: number) => {
    const nextIndex = (fromIndex + delta + REGIONS.length) % REGIONS.length;
    const next = REGIONS[nextIndex];
    onSelect(next.id);
    buttonRefs.current[nextIndex]?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        event.preventDefault();
        moveFocus(index, 1);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        event.preventDefault();
        moveFocus(index, -1);
        break;
      case "Home":
        event.preventDefault();
        onSelect(REGIONS[0].id);
        buttonRefs.current[0]?.focus();
        break;
      case "End":
        event.preventDefault();
        onSelect(REGIONS[REGIONS.length - 1].id);
        buttonRefs.current[REGIONS.length - 1]?.focus();
        break;
      default:
        break;
    }
  };

  return (
    <div className="min-w-0 rounded-2xl border border-zinc-200 bg-white shadow-sm">
      <p aria-live="polite" className="sr-only">
        {selected.name} selected. Average price ${selected.avgPriceUsd}, {selected.daysToSell}{" "}
        days to sell, {label} demand.
      </p>

      <div className="flex items-center justify-between gap-3 border-b border-zinc-200 px-5 py-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
          Service regions
        </p>
        <p className="text-xs font-normal text-zinc-500">
          <span className="tabular-nums font-semibold text-zinc-700">{REGIONS.length}</span> fixed
          zones
        </p>
      </div>

      <div className="px-5 pt-5">
        <div
          role="radiogroup"
          aria-label="Select a service region to see its resale data"
          className="relative mx-auto w-full max-w-[280px]"
          style={{ aspectRatio: "521.1 / 478.4" }}
        >
          {REGIONS.map((region, index) => {
            const isSelected = region.id === selectedId;
            return (
              <button
                key={region.id}
                ref={(el) => {
                  buttonRefs.current[index] = el;
                }}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-label={`${region.name}. Average price $${region.avgPriceUsd}, ${region.daysToSell} days to sell, ${demandLabel(region.demandScore)} demand.`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => onSelect(region.id)}
                onKeyDown={(event) => handleKeyDown(event, index)}
                style={{
                  left: `${region.left}%`,
                  top: `${region.top}%`,
                  width: `${region.width}%`,
                  height: `${region.height}%`,
                }}
                className="absolute flex items-center justify-center rounded-md outline-offset-2 focus-visible:outline-2 focus-visible:outline-rose-700"
              >
                <span
                  aria-hidden="true"
                  style={{ clipPath: HEX_CLIP }}
                  className={[
                    "absolute inset-0 border transition-colors duration-200",
                    isSelected
                      ? "border-rose-800 bg-rose-700"
                      : "border-zinc-200 bg-zinc-50 hover:border-rose-300 hover:bg-rose-50",
                  ].join(" ")}
                />
                <span className="relative z-10 flex flex-col items-center gap-1 px-1 text-center leading-tight">
                  {isSelected ? (
                    <Check className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                  ) : null}
                  <span
                    className={[
                      "text-[11px] font-semibold",
                      isSelected ? "text-white" : "text-zinc-800",
                    ].join(" ")}
                  >
                    {region.name}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-center text-xs font-normal text-zinc-500">
          Click, tap, or use arrow keys to move between regions.
        </p>
      </div>

      {/* Always-visible proof panel for whichever region is currently selected. */}
      <div className="grid grid-cols-3 gap-px border-t border-zinc-200 bg-zinc-200">
        <div className="flex flex-col gap-1 bg-white px-4 py-4">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
            <TrendingUp className="h-3.5 w-3.5 text-rose-700" aria-hidden="true" />
            Avg price
          </span>
          <span className="text-2xl font-extrabold tabular-nums text-zinc-900">
            ${selected.avgPriceUsd}
          </span>
        </div>
        <div className="flex flex-col gap-1 bg-white px-4 py-4">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
            <Clock className="h-3.5 w-3.5 text-rose-700" aria-hidden="true" />
            Days to sell
          </span>
          <span className="text-2xl font-extrabold tabular-nums text-zinc-900">
            {selected.daysToSell}
          </span>
        </div>
        <div className="flex flex-col gap-1 bg-white px-4 py-4">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
            <Gauge className="h-3.5 w-3.5 text-rose-700" aria-hidden="true" />
            Demand
          </span>
          <span className="text-2xl font-extrabold tabular-nums text-zinc-900">
            {label}
            <span className="ml-1.5 text-xs font-semibold text-zinc-500">
              {selected.demandScore}/100
            </span>
          </span>
        </div>
      </div>

      <p className="border-t border-zinc-200 px-5 py-3 text-xs font-normal leading-[1.5] text-zinc-500">
        {selected.name}: {selected.itemsSold30d} running-shoe resales closed in the last 30 days,
        part of {TOTAL_ITEMS_SOLD_30D} across all seven regions. Average days-to-sell over every
        region is {AVG_DAYS_TO_SELL}.
      </p>
    </div>
  );
}
