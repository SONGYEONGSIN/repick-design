"use client";

import { Table2 } from "lucide-react";
import type { AriaAttributes } from "react";
import { useMemo, useState } from "react";
import { Campaign, campaignStatus, CHANNEL_META, compactNumber, formatDayRange, pct, STATUS_META } from "./data";
import { BORDER, cx, FOCUS, TEXT_MUTED, TEXT_MUTED_ON_TINT, TEXT_STRONG } from "./tokens";
import { Badge, Card, CardHead, CHANNEL_ICONS, SortIcon, STATUS_ICONS } from "./ui";

type SortKey = "name" | "channel" | "status" | "window" | "audience" | "bounce" | "spam" | "unsub";

const COLUMNS: { key: SortKey; label: string; numeric?: boolean; hideBelowMd?: boolean }[] = [
  { key: "name", label: "Campaign" },
  { key: "channel", label: "Channel" },
  { key: "status", label: "Status" },
  { key: "window", label: "Send window", numeric: true },
  { key: "audience", label: "Audience", numeric: true },
  { key: "bounce", label: "Bounce", numeric: true, hideBelowMd: true },
  { key: "spam", label: "Spam", numeric: true, hideBelowMd: true },
  { key: "unsub", label: "Unsub", numeric: true, hideBelowMd: true },
];

function sortValue(c: Campaign, key: SortKey): number | string {
  switch (key) {
    case "name":
      return c.name;
    case "channel":
      return CHANNEL_META[c.channel].label;
    case "status":
      return STATUS_META[campaignStatus(c)].label;
    case "window":
      return c.startDay;
    case "audience":
      return c.audience;
    case "bounce":
      return c.bounceRate;
    case "spam":
      return c.spamRate;
    case "unsub":
      return c.unsubRate;
  }
}

// The data-table fallback the chart catalog requires for a low-a11y-grade visualization like a
// Gantt: the exact same rows the calendar above draws, fully sortable and keyboard-navigable, with
// no information available only as a bar's pixel width or position.
export default function ScheduleTable({ rows, pinnedId, onPinToggle }: { rows: Campaign[]; pinnedId: string | null; onPinToggle: (id: string) => void }) {
  const [sortKey, setSortKey] = useState<SortKey>("window");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const sorted = useMemo(() => {
    const copy = [...rows];
    copy.sort((a, b) => {
      const av = sortValue(a, sortKey);
      const bv = sortValue(b, sortKey);
      const cmp = typeof av === "string" ? av.localeCompare(bv as string) : (av as number) - (bv as number);
      return sortDir === "asc" ? cmp : -cmp;
    });
    return copy;
  }, [rows, sortKey, sortDir]);

  function onSort(key: SortKey) {
    if (key === sortKey) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  return (
    <Card>
      <CardHead title="Schedule table" Icon={Table2} hint="Every bar in the calendar above, as plain rows — sort any column, or use it as a full keyboard-navigable alternative to the chart." />

      {/* Desktop/tablet: a real semantic table, min-w on the <table> itself, never on a cell. */}
      <div className="mt-3 hidden overflow-hidden rounded-xl border sm:block" style={{ borderColor: "#e4e4e7" }}>
        <table className="w-full min-w-full border-collapse text-left">
          <thead>
            <tr className="bg-zinc-50">
              {COLUMNS.map((col) => {
                const active = col.key === sortKey;
                const ariaSort = active ? (sortDir === "asc" ? "ascending" : "descending") : "none";
                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={ariaSort as AriaAttributes["aria-sort"]}
                    className={cx("whitespace-nowrap px-3 py-2 text-[11px] font-medium uppercase tracking-[0.06em]", TEXT_MUTED_ON_TINT, col.hideBelowMd && "hidden md:table-cell", col.numeric && "text-right")}
                  >
                    <button type="button" onClick={() => onSort(col.key)} className={cx("inline-flex items-center gap-1 rounded px-1 py-1.5", FOCUS, col.numeric && "flex-row-reverse")}>
                      {col.label}
                      <SortIcon direction={active ? sortDir : false} />
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sorted.map((c) => {
              const status = campaignStatus(c);
              const ChannelIcon = CHANNEL_ICONS[CHANNEL_META[c.channel].iconKey];
              const StatusIcon = STATUS_ICONS[STATUS_META[status].iconKey];
              const isPinned = pinnedId === c.id;
              return (
                <tr key={c.id} className={cx("border-t", isPinned ? "bg-emerald-50/60" : "hover:bg-zinc-50")} style={{ borderColor: "#f4f4f5" }}>
                  <td className="min-w-0 px-3 py-2">
                    <button type="button" onClick={() => onPinToggle(c.id)} aria-pressed={isPinned} className={cx("block max-w-[220px] truncate rounded px-0.5 py-2 text-left text-[13px] font-medium", TEXT_STRONG, FOCUS)}>
                      {c.name}
                    </button>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">
                    <Badge Icon={ChannelIcon}>{CHANNEL_META[c.channel].label}</Badge>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">
                    <Badge tone={status === "sending" ? "accent" : "neutral"} Icon={StatusIcon}>
                      {STATUS_META[status].label}
                    </Badge>
                  </td>
                  <td className={cx("whitespace-nowrap px-3 py-2 text-right text-[13px] font-normal tabular-nums", TEXT_MUTED)}>{formatDayRange(c.startDay, c.endDay)}</td>
                  <td className={cx("whitespace-nowrap px-3 py-2 text-right text-[13px] font-normal tabular-nums", TEXT_STRONG)}>{compactNumber(c.audience)}</td>
                  <td className={cx("hidden whitespace-nowrap px-3 py-2 text-right text-[13px] font-normal tabular-nums md:table-cell", TEXT_MUTED)}>{pct(c.bounceRate)}</td>
                  <td className={cx("hidden whitespace-nowrap px-3 py-2 text-right text-[13px] font-normal tabular-nums md:table-cell", TEXT_MUTED)}>{pct(c.spamRate)}</td>
                  <td className={cx("hidden whitespace-nowrap px-3 py-2 text-right text-[13px] font-normal tabular-nums md:table-cell", TEXT_MUTED)}>{pct(c.unsubRate)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile: the same sorted rows as stacked cards, never a horizontally-scrolled table. */}
      <ul className="mt-3 flex flex-col gap-2 sm:hidden">
        {sorted.map((c) => {
          const status = campaignStatus(c);
          const ChannelIcon = CHANNEL_ICONS[CHANNEL_META[c.channel].iconKey];
          const StatusIcon = STATUS_ICONS[STATUS_META[status].iconKey];
          const isPinned = pinnedId === c.id;
          return (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => onPinToggle(c.id)}
                aria-pressed={isPinned}
                className={cx("flex w-full flex-col gap-1.5 rounded-xl border p-3 text-left", BORDER, isPinned ? "bg-emerald-50/60" : "bg-white", FOCUS)}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className={cx("min-w-0 flex-1 truncate text-[13px] font-medium", TEXT_STRONG)}>{c.name}</p>
                  <span className={cx("shrink-0 tabular-nums text-[12px] font-medium", TEXT_STRONG)}>{compactNumber(c.audience)}</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge Icon={ChannelIcon}>{CHANNEL_META[c.channel].label}</Badge>
                  <Badge tone={status === "sending" ? "accent" : "neutral"} Icon={StatusIcon}>
                    {STATUS_META[status].label}
                  </Badge>
                  <span className={cx("ml-auto whitespace-nowrap text-[11px] font-normal tabular-nums", TEXT_MUTED)}>{formatDayRange(c.startDay, c.endDay)}</span>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
