"use client";

import { useMemo, useState } from "react";
import { CalendarDays, X } from "lucide-react";
import {
  CHANNELS,
  CHANNEL_LABEL,
  CURRENT_WEEK_DAYS,
  WEEKDAY_LABELS,
  WEEKS,
  TODAY,
  dayNumber,
  formatDayHeading,
  isOverdue,
  isPast,
  isToday,
  monthShort,
  type Channel,
  type ContentItem,
} from "./data";
import { CHANNEL_ICON, OwnerMark, StageBadge } from "./ui";

const VISIBLE_PER_DAY = 2;

/**
 * Primary surface: the content calendar. Two independently-scoped pieces of state live here:
 *
 * - `selectedDay` (click a day) only changes the Day Lineup panel at the bottom of this
 *   component. It never changes KPI numbers, the board rail, or any other day cell, and the
 *   lineup it opens always lists every item for that day regardless of the channel filter below.
 * - `focusChannel` (click a channel chip) only re-tints the chips drawn *inside* calendar day
 *   cells. It never touches the board rail, the KPI strip, or the Day Lineup panel's contents.
 *
 * `hoverDay` is ephemeral drag-over highlight state, discarded on drop/leave.
 */
export default function CalendarPane({
  items,
  onDropOnDay,
  selectedDay,
  onSelectDay,
  focusChannel,
  onSelectChannel,
}: {
  items: ContentItem[];
  onDropOnDay: (id: string, date: string) => void;
  selectedDay: string | null;
  onSelectDay: (date: string | null) => void;
  focusChannel: Channel | null;
  onSelectChannel: (channel: Channel | null) => void;
}) {
  const [hoverDay, setHoverDay] = useState<string | null>(null);

  const itemsByDay = useMemo(() => {
    const map = new Map<string, ContentItem[]>();
    for (const item of items) {
      if (!item.date) continue;
      const list = map.get(item.date) ?? [];
      list.push(item);
      map.set(item.date, list);
    }
    return map;
  }, [items]);

  const weekVelocity = useMemo(() => {
    const counts: Record<Channel, number> = { blog: 0, newsletter: 0, social: 0, video: 0 };
    let total = 0;
    for (const item of items) {
      if (!item.date || !CURRENT_WEEK_DAYS.includes(item.date)) continue;
      if (item.stage !== "scheduled" && item.stage !== "published") continue;
      counts[item.channel] += 1;
      total += 1;
    }
    return { counts, total };
  }, [items]);

  const selectedDayItems = selectedDay ? itemsByDay.get(selectedDay) ?? [] : [];

  return (
    <section className="flex min-w-0 flex-col gap-4" aria-labelledby="calendar-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="calendar-heading" className="flex items-center gap-2 text-xl font-bold text-zinc-900">
          <CalendarDays className="h-5 w-5 text-zinc-400" aria-hidden="true" />
          <span style={{ fontFamily: "var(--font-display-wide)" }}>December 2025</span>
        </h2>
        <p className="text-xs text-zinc-500">
          Today is <span className="font-bold text-zinc-700">{formatDayHeading(TODAY)}</span>
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter calendar by channel">
          <button
            type="button"
            aria-pressed={focusChannel === null}
            onClick={() => onSelectChannel(null)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600 ${
              focusChannel === null
                ? "border-lime-600 bg-lime-100 text-zinc-900"
                : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
            }`}
          >
            All channels
          </button>
          {CHANNELS.map((channel) => {
            const Icon = CHANNEL_ICON[channel];
            const active = focusChannel === channel;
            return (
              <button
                key={channel}
                type="button"
                aria-pressed={active}
                onClick={() => onSelectChannel(channel)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600 ${
                  active
                    ? "border-lime-600 bg-lime-100 text-zinc-900"
                    : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {CHANNEL_LABEL[channel]}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-zinc-500">
          This week (Dec 8–14):{" "}
          {CHANNELS.map((channel, i) => (
            <span key={channel}>
              {i > 0 ? " · " : ""}
              {CHANNEL_LABEL[channel]} <span className="font-bold tabular-nums text-zinc-700">{weekVelocity.counts[channel]}</span>
            </span>
          ))}
          {" — "}
          <span className="font-bold tabular-nums text-zinc-700">{weekVelocity.total}</span> total
        </p>
      </div>

      {/* Desktop / tablet: a real 7-column month grid. table-fixed + percentage colgroup keeps
          it from ever forcing horizontal scroll. */}
      <div className="hidden overflow-hidden rounded-xl border border-zinc-200 md:block">
        <table className="w-full table-fixed border-collapse">
          <caption className="sr-only">
            December 2025 into early January 2026 content calendar, by week, with publish items per
            day
          </caption>
          <colgroup>
            {WEEKDAY_LABELS.map((label) => (
              <col key={label} style={{ width: "14.2857%" }} />
            ))}
          </colgroup>
          <thead>
            <tr className="bg-zinc-50">
              {WEEKDAY_LABELS.map((label) => (
                <th
                  key={label}
                  scope="col"
                  className="border-b border-zinc-200 px-2 py-2 text-left text-xs font-bold text-zinc-600"
                >
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {WEEKS.map((week) => (
              <tr key={week.label}>
                {week.days.map((date) => {
                  const dayItems = itemsByDay.get(date) ?? [];
                  const visible = dayItems.slice(0, VISIBLE_PER_DAY);
                  const overflow = dayItems.length - visible.length;
                  const selected = selectedDay === date;
                  const hovered = hoverDay === date;
                  const today = isToday(date);
                  const past = isPast(date);

                  let cellTone = "border border-zinc-200 bg-white";
                  if (selected) cellTone = "border-2 border-zinc-900 bg-white";
                  else if (hovered) cellTone = "border-2 border-lime-600 bg-lime-50";
                  else if (today) cellTone = "border-2 border-lime-600 bg-white";
                  else if (past) cellTone = "border border-dashed border-zinc-200 bg-zinc-50";

                  return (
                    <td key={date} className="p-1 align-top">
                      <button
                        type="button"
                        onClick={() => onSelectDay(selected ? null : date)}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setHoverDay(date);
                        }}
                        onDragLeave={() => setHoverDay(null)}
                        onDrop={(e) => {
                          e.preventDefault();
                          const id = e.dataTransfer.getData("text/plain");
                          if (id) onDropOnDay(id, date);
                          setHoverDay(null);
                        }}
                        className={`flex h-[112px] w-full min-w-0 flex-col items-stretch gap-1 rounded-lg p-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600 ${cellTone}`}
                      >
                        <span className="flex items-center justify-between gap-1">
                          <span
                            className={`text-sm font-bold tabular-nums ${
                              past ? "text-zinc-600" : "text-zinc-800"
                            }`}
                          >
                            {dayNumber(date)}
                            {monthShort(date) === "Jan" && (
                              <span className="ml-1 text-[10px] font-medium text-zinc-600">Jan</span>
                            )}
                          </span>
                          {today && (
                            <span className="rounded-full bg-lime-500 px-1.5 py-0.5 text-[10px] font-bold text-zinc-900">
                              Today
                            </span>
                          )}
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col gap-1 overflow-hidden">
                          {visible.map((item) => {
                            const Icon = CHANNEL_ICON[item.channel];
                            const overdue = isOverdue(item);
                            const dimmed = focusChannel !== null && item.channel !== focusChannel;
                            let chipTone = "border border-zinc-200 bg-white text-zinc-700";
                            if (dimmed) chipTone = "border border-zinc-100 bg-zinc-50 text-zinc-500";
                            else if (overdue) chipTone = "border border-lime-300 bg-lime-100 text-zinc-900";
                            else if (item.stage === "published") chipTone = "border border-zinc-200 bg-zinc-100 text-zinc-700";
                            return (
                              <span
                                key={item.id}
                                draggable={item.stage === "scheduled"}
                                onDragStart={(e) => {
                                  e.stopPropagation();
                                  e.dataTransfer.setData("text/plain", item.id);
                                  e.dataTransfer.effectAllowed = "move";
                                }}
                                className={`flex min-w-0 items-center gap-1 truncate rounded px-1.5 py-0.5 text-[11px] ${chipTone} ${
                                  item.stage === "scheduled" ? "cursor-grab active:cursor-grabbing" : ""
                                }`}
                              >
                                <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
                                <span className="truncate">{item.title}</span>
                              </span>
                            );
                          })}
                          {overflow > 0 && (
                            <span className="text-[10px] text-zinc-600">+{overflow} more</span>
                          )}
                        </span>
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: a stacked agenda instead of a squeezed 7-column grid. No drag here (touch
          browsers don't fire HTML5 drag events); tapping a day still opens the same Day Lineup
          panel, and the pipeline's "Advance" button remains the way to schedule on mobile. */}
      <div className="flex flex-col gap-3 md:hidden">
        {WEEKS.map((week) => (
          <div key={week.label} className="flex flex-col gap-1.5">
            <p className="text-xs font-bold text-zinc-500">{week.label}</p>
            <ul className="flex flex-col gap-1.5">
              {week.days.map((date) => {
                const dayItems = itemsByDay.get(date) ?? [];
                const selected = selectedDay === date;
                const today = isToday(date);
                const past = isPast(date);
                let tone = "border-zinc-200 bg-white";
                if (selected) tone = "border-zinc-900 bg-white";
                else if (today) tone = "border-lime-600 bg-white";
                else if (past) tone = "border-dashed border-zinc-200 bg-zinc-50";
                return (
                  <li key={date}>
                    <button
                      type="button"
                      onClick={() => onSelectDay(selected ? null : date)}
                      className={`flex w-full min-w-0 items-center gap-2 rounded-lg border p-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600 ${tone}`}
                    >
                      <span className="w-16 shrink-0 text-xs font-bold tabular-nums text-zinc-700">
                        {monthShort(date)} {dayNumber(date)}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-xs text-zinc-600">
                        {dayItems.length === 0
                          ? "No posts"
                          : dayItems.map((it) => it.title).join(", ")}
                      </span>
                      {today && (
                        <span className="shrink-0 rounded-full bg-lime-500 px-1.5 py-0.5 text-[10px] font-bold text-zinc-900">
                          Today
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-zinc-900">
            {selectedDay ? `Day lineup — ${formatDayHeading(selectedDay)}` : "Day lineup"}
          </h2>
          {selectedDay && (
            <button
              type="button"
              aria-label="Close day lineup"
              onClick={() => onSelectDay(null)}
              className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
        {selectedDay ? (
          selectedDayItems.length > 0 ? (
            <ul className="mt-3 flex flex-col gap-2">
              {selectedDayItems.map((item) => {
                const Icon = CHANNEL_ICON[item.channel];
                return (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-100 px-3 py-2"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <Icon className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden="true" />
                      <span className="min-w-0 truncate text-sm font-medium text-zinc-900">
                        {item.title}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                      <OwnerMark name={item.owner} />
                      <StageBadge stage={item.stage} />
                      {isOverdue(item) && (
                        <span className="rounded-full bg-lime-100 px-2 py-0.5 text-[11px] font-bold text-zinc-900">
                          Overdue
                        </span>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-zinc-500">
              Nothing scheduled yet. Drop a draft from the pipeline onto this day.
            </p>
          )
        ) : (
          <p className="mt-3 text-sm text-zinc-500">
            Select a day on the calendar to preview its full lineup.
          </p>
        )}
      </div>
    </section>
  );
}
