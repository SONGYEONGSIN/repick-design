import { Building2 } from "lucide-react";
import { HUB_CAPACITY, HUB_LABEL, REAL_HUBS, hubUtilizationPct } from "./data";
import { formatInt } from "./format";
import { RadialGauge, Tile, TileHead } from "./ui";

export function HubGaugeCard() {
  return (
    <Tile spanClass="lg:col-span-4 lg:row-span-1" labelledBy="hub-gauge-title">
      <TileHead icon={<Building2 className="h-3.5 w-3.5" aria-hidden="true" />} title="Hub capacity used — today" titleId="hub-gauge-title" />
      <div className="flex flex-1 items-center justify-between gap-2 p-3">
        {REAL_HUBS.map((hub) => {
          const pct = hubUtilizationPct(hub);
          return (
            <div key={hub} className="flex min-w-0 flex-1 flex-col items-center gap-1">
              <RadialGauge pct={pct} size={52} ariaLabel={`${HUB_LABEL[hub]}, ${pct}% of ${formatInt(HUB_CAPACITY[hub])}-unit daily capacity used today`} />
              <span className="truncate text-[11px] font-medium text-zinc-300">{HUB_LABEL[hub]}</span>
            </div>
          );
        })}
      </div>
    </Tile>
  );
}
