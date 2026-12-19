import { Tags } from "lucide-react";
import { GRADED_TODAY, LISTED_TODAY, PUBLISH_RATE_PCT, PUBLISH_RATE_TARGET_PCT, PUBLISH_RATE_TREND } from "./data";
import { formatInt } from "./format";
import { ProgressBar, Sparkline, Tile, TileHead } from "./ui";

export function ListingRateCard() {
  return (
    <Tile spanClass="lg:col-span-3 lg:row-span-1" labelledBy="listing-rate-title" id="listing-rate">
      <TileHead icon={<Tags className="h-3.5 w-3.5" aria-hidden="true" />} title="Listing publish rate" titleId="listing-rate-title" />
      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div className="flex items-end justify-between gap-2">
          <p className="text-[22px] leading-none font-semibold tabular-nums text-zinc-50">{PUBLISH_RATE_PCT}%</p>
          <Sparkline values={PUBLISH_RATE_TREND} width={64} height={22} ariaLabel="Publish rate, last 7 days" />
        </div>
        <ProgressBar pct={PUBLISH_RATE_PCT} label="Listing publish rate vs target" />
        <p className="text-[11px] text-zinc-400">
          {formatInt(LISTED_TODAY)} of {formatInt(GRADED_TODAY)} graded · target {PUBLISH_RATE_TARGET_PCT}%
        </p>
      </div>
    </Tile>
  );
}
