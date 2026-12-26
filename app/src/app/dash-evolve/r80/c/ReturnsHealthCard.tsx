import { Undo2 } from "lucide-react";
import { RETURNS_PROCESSED_TODAY, RETURN_REASONS } from "./data";
import { formatDecimal1, formatInt } from "./format";
import { Tile, TileHead } from "./ui";

export function ReturnsHealthCard() {
  return (
    <Tile spanClass="lg:col-span-4 lg:row-span-1" labelledBy="returns-health-title" id="returns-health">
      <TileHead
        icon={<Undo2 className="h-3.5 w-3.5" aria-hidden="true" />}
        title="Returns & disputes"
        titleId="returns-health-title"
        trailing={<span className="text-[12px] tabular-nums text-zinc-400">{formatInt(RETURNS_PROCESSED_TODAY)} today</span>}
      />
      <div className="flex-1 overflow-y-auto">
        <table className="w-full table-fixed border-collapse">
          <caption className="sr-only">Returns and disputes processed today, grouped by reason.</caption>
          <colgroup>
            <col style={{ width: "54%" }} />
            <col style={{ width: "22%" }} />
            <col style={{ width: "24%" }} />
          </colgroup>
          <thead>
            <tr className="border-b border-white/10">
              <th scope="col" className="px-4 py-2 text-left text-[11px] font-semibold tracking-wide text-zinc-400 uppercase">
                Reason
              </th>
              <th scope="col" className="px-2 py-2 text-right text-[11px] font-semibold tracking-wide text-zinc-400 uppercase">
                Count
              </th>
              <th scope="col" className="px-4 py-2 text-right text-[11px] font-semibold tracking-wide text-zinc-400 uppercase">
                Avg res.
              </th>
            </tr>
          </thead>
          <tbody>
            {RETURN_REASONS.map((row) => (
              <tr key={row.reason} className="border-b border-white/5 last:border-b-0">
                <td className="truncate px-4 py-1.5 text-[12.5px] text-zinc-200">{row.reason}</td>
                <td className="px-2 py-1.5 text-right text-[12.5px] font-medium tabular-nums whitespace-nowrap text-zinc-100">
                  {formatInt(row.count)}
                </td>
                <td className="px-4 py-1.5 text-right text-[12.5px] tabular-nums whitespace-nowrap text-zinc-400">
                  {formatDecimal1(row.avgResolutionHrs)}h
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Tile>
  );
}
