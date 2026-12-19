"use client";

import { Histogram } from "./Histogram";
import { BATTERY_MAX, BATTERY_MIN, BATTERY_MIN_GAP, BATTERY_STEP, PRICE_MAX, PRICE_MIN, PRICE_MIN_GAP, PRICE_STEP } from "./listings";
import type { MatchState, RangeTuple } from "./model";
import { FULL_MAX_BIN } from "./model";
import { RangeBrush } from "./RangeBrush";
import { ACCENT_TEXT, BORDER, EYEBROW, FG, SURFACE } from "./tokens";

interface DeviceProps {
  priceRange: RangeTuple;
  batteryRange: RangeTuple;
  onPriceChange: (next: [number, number]) => void;
  onBatteryChange: (next: [number, number]) => void;
  state: MatchState;
}

function formatPrice(n: number): string {
  return `$${n.toLocaleString("en-US")}`;
}
function formatBattery(n: number): string {
  return `${n}%`;
}

/**
 * The Range Finder device itself: two independent, continuous dual-handle brushes (price range,
 * battery-health range) feeding one shared histogram and match-count readout. Every number here
 * comes from the `state` prop, which the caller built with the SAME `deriveMatchState` the hero
 * caption, the 2-card strip, the explore section and the closing CTA all read — never a second
 * hardcoded literal.
 */
export function Device({ priceRange, batteryRange, onPriceChange, onBatteryChange, state }: DeviceProps) {
  return (
    <div className="min-w-0 rounded-2xl p-3.5 sm:p-4" style={{ border: `1px solid ${BORDER}`, backgroundColor: SURFACE }}>
      <p className={EYEBROW} style={{ color: ACCENT_TEXT }}>
        Range finder
      </p>

      <div className="mt-3 flex min-w-0 flex-col gap-4">
        <RangeBrush
          idPrefix="price"
          label="Price range"
          min={PRICE_MIN}
          max={PRICE_MAX}
          step={PRICE_STEP}
          minGap={PRICE_MIN_GAP}
          value={priceRange}
          onChange={onPriceChange}
          formatValue={formatPrice}
        />
        <RangeBrush
          idPrefix="battery"
          label="Battery health floor"
          min={BATTERY_MIN}
          max={BATTERY_MAX}
          step={BATTERY_STEP}
          minGap={BATTERY_MIN_GAP}
          value={batteryRange}
          onChange={onBatteryChange}
          formatValue={formatBattery}
        />
      </div>

      <div className="mt-4 min-w-0">
        <Histogram bins={state.bins} maxBin={FULL_MAX_BIN} />
      </div>

      <p className="mt-2 text-[13px] font-semibold tabular-nums" style={{ color: FG }} aria-live="polite">
        {state.countLabel}
      </p>
    </div>
  );
}
