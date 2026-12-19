"use client";

import { TrendingDown, TrendingUp } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { CHANNEL_OWNERS, CHANNELS, CHANNEL_ORDER, ChannelId, channelTotals, GRAND_TOTAL, Model, pct, usd } from "./data";
import { cx, FOCUS_INSET, TEXT_PRIMARY, TEXT_SECONDARY, TEXT_SECONDARY_TINT, TRANSITION } from "./tokens";
import { Badge, ICONS, Progress, SortIcon, Sparkline } from "./ui";

type SortKey = "channel" | "attributed" | "share" | "momentum";

// Deliberately few, deliberately narrow columns. This table lives inside an 8/12-width card next
// to a split pane at 2xl+, and the catalog's own hard-won notes flag 1264–1366px desktop as the
// width where a table that looks fine full-bleed quietly overflows its card by a small margin —
// so every text cell below carries an explicit max-width + truncate rather than relying on the
// browser's auto table layout to guess something safe.
export default function ChannelBreakdownTable({ model, pinnedId, onPinToggle }: { model: Model; pinnedId: string | null; onPinToggle: (nodeId: string) => void }) {
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "attributed", dir: "desc" });
  const totals = channelTotals(model);

  const rows = useMemo(() => {
    const list = CHANNEL_ORDER.map((id) => ({
      id,
      name: CHANNELS[id].name,
      iconKey: CHANNELS[id].iconKey,
      owner: CHANNEL_OWNERS[id],
      attributed: totals[id],
      share: totals[id] / GRAND_TOTAL,
      momPct: CHANNELS[id].momPct,
      trend: CHANNELS[id].trend,
    }));
    const dir = sort.dir === "asc" ? 1 : -1;
    list.sort((a, b) => {
      if (sort.key === "channel") return dir * a.name.localeCompare(b.name);
      if (sort.key === "attributed") return dir * (a.attributed - b.attributed);
      if (sort.key === "share") return dir * (a.share - b.share);
      return dir * (a.momPct - b.momPct);
    });
    return list;
  }, [sort, totals]);

  function toggleSort(key: SortKey) {
    setSort((prev) => (prev.key === key ? { key, dir: prev.dir === "asc" ? "desc" : "asc" } : { key, dir: "desc" }));
  }

  const headers: [SortKey, string, string][] = [
    ["channel", "Channel", ""],
    ["attributed", "Attributed", ""],
    ["share", "Share", "hidden sm:table-cell"],
    ["momentum", "Momentum", "hidden md:table-cell"],
  ];

  return (
    <table className="w-full border-collapse text-sm">
      <caption className="sr-only">Attributed pipeline value by channel under the {model}-touch model, with share of total pipeline and 30-day momentum.</caption>
      <thead>
        <tr className="bg-zinc-100">
          <th scope="col" className="w-9 p-0" aria-hidden="true" />
          {headers.map(([key, label, hideCls]) => {
            const active = sort.key === key;
            const dir: "asc" | "desc" | false = active ? sort.dir : false;
            return (
              <th key={key} scope="col" aria-sort={active ? (sort.dir === "asc" ? "ascending" : "descending") : "none"} className={cx("p-0", hideCls)}>
                <button
                  type="button"
                  onClick={() => toggleSort(key)}
                  className={cx(
                    "flex min-h-11 w-full items-center gap-1 whitespace-nowrap px-2.5 py-2 text-left text-[11px] font-medium uppercase tracking-[0.05em]",
                    TEXT_SECONDARY_TINT,
                    TRANSITION,
                    FOCUS_INSET,
                    "hover:text-zinc-900",
                  )}
                >
                  {label}
                  <SortIcon direction={dir} />
                </button>
              </th>
            );
          })}
          <th scope="col" className="hidden w-11 p-0 sm:table-cell" aria-hidden="true" />
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const Icon = ICONS[row.iconKey];
          const isPinned = pinnedId === `channel:${row.id as ChannelId}`;
          const positive = row.momPct >= 0;
          return (
            <tr key={row.id} className={cx("border-t border-zinc-100", TRANSITION, isPinned ? "bg-teal-50/60" : "hover:bg-zinc-50")}>
              <td className="px-2 py-2.5 text-center align-middle">
                <button
                  type="button"
                  aria-pressed={isPinned}
                  aria-label={`${isPinned ? "Unpin" : "Pin"} ${row.name} to the pinned node panel`}
                  onClick={() => onPinToggle(`channel:${row.id}`)}
                  className={cx(
                    "grid h-7 w-7 place-items-center rounded-md",
                    TRANSITION,
                    FOCUS_INSET,
                    isPinned ? "bg-teal-600 text-white" : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200",
                  )}
                >
                  <Icon size={13} aria-hidden="true" />
                </button>
              </td>
              <td className="px-2.5 py-2.5">
                <span className={cx("block max-w-[92px] truncate text-[13px] font-medium sm:max-w-[120px] lg:max-w-[150px]", TEXT_PRIMARY)}>{row.name}</span>
              </td>
              <td className="whitespace-nowrap px-2.5 py-2.5 text-[13px] font-medium tabular-nums text-zinc-900">{usd(row.attributed)}</td>
              <td className="hidden px-2.5 py-2.5 sm:table-cell">
                <div className="flex items-center gap-1.5">
                  <div className="w-12 shrink-0">
                    <Progress value={row.share} />
                  </div>
                  <span className={cx("shrink-0 whitespace-nowrap text-xs font-normal tabular-nums", TEXT_SECONDARY)}>{pct(row.share, 0)}</span>
                </div>
              </td>
              <td className="hidden px-2.5 py-2.5 md:table-cell">
                <div className="flex items-center gap-1.5">
                  <Sparkline values={row.trend} positive={positive} />
                  <Badge tone={positive ? "accent" : "neutral"} Icon={positive ? TrendingUp : TrendingDown}>
                    {positive ? "+" : ""}
                    {row.momPct.toFixed(1)}%
                  </Badge>
                </div>
              </td>
              <td className="hidden px-2 py-2.5 sm:table-cell">
                <Image
                  src={`https://images.unsplash.com/photo-${row.owner.avatarId}?w=56&h=56&fit=crop&crop=faces`}
                  alt={`${row.owner.name}, ${row.name} owner`}
                  width={24}
                  height={24}
                  className="h-6 w-6 shrink-0 rounded-full border border-zinc-200 bg-zinc-100 object-cover"
                />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
