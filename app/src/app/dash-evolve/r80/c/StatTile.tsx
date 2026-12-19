import type { ComponentType } from "react";
import { Tile, TrendTag } from "./ui";

export function StatTile({
  icon: Icon,
  label,
  value,
  caption,
  trendDirection,
  trendLabel,
  trendGood,
  spanClass,
}: {
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean | "true" | "false" }>;
  label: string;
  value: string;
  caption: string;
  trendDirection: "up" | "down";
  trendLabel: string;
  trendGood: boolean;
  spanClass: string;
}) {
  return (
    <Tile spanClass={spanClass} className="p-4" labelledBy={undefined}>
      <div className="flex items-center gap-1.5 text-zinc-400">
        <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate text-[11px] font-semibold tracking-wide uppercase">{label}</span>
      </div>
      <p className="mt-2 text-[22px] leading-none font-semibold tabular-nums text-zinc-50">{value}</p>
      <div className="mt-2 flex items-center justify-between gap-2">
        <TrendTag direction={trendDirection} label={trendLabel} good={trendGood} />
      </div>
      <p className="mt-1 truncate text-[11px] text-zinc-400">{caption}</p>
    </Tile>
  );
}
