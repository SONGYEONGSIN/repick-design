"use client";

// The route's required real data table: every content item, sortable, with the component-system
// pieces (badges, avatar cells, a dropdown filter, a toggle filter) the brief asks for even though
// the calendar/board above is the page's actual protagonist. `table-fixed` + `<colgroup>`
// percentages sum to 100% so desktop widths never need a scrollbar; the single `min-w-[640px]` on
// the `<table>` element itself (never on a `<td>`/`<th>`) only engages the one `overflow-x-auto`
// wrapper below it at narrow phone widths, which is the only horizontal-scroll container on this
// route — chosen over clipping the stage badge against its allocated column width.

import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Filter } from "lucide-react";
import { CHANNEL_IDS, CHANNEL_META, CONTENT_ITEMS, STAGE_META, authorById, formatShortDate, type ChannelId, type ContentItem } from "./data";
import { Avatar, DropdownMenu, StageBadge, ToggleSwitch } from "./ui";
import { FOCUS_RING_INSET } from "./focus";

type ChannelFilter = "all" | ChannelId;

const CHANNEL_FILTER_OPTIONS: Array<{ value: ChannelFilter; label: string }> = [
  { value: "all", label: "All channels" },
  ...CHANNEL_IDS.map((c) => ({ value: c, label: CHANNEL_META[c].label })),
];

type SortColumn = "title" | "channel" | "stage" | "day";
type SortDirection = "asc" | "desc";

const COLUMNS: Array<{ id: SortColumn; label: string }> = [
  { id: "title", label: "Title" },
  { id: "channel", label: "Channel" },
  { id: "stage", label: "Stage" },
  { id: "day", label: "Date" },
];

export default function LibraryTable({ onPinItem }: { onPinItem: (id: string) => void }) {
  const [sortColumn, setSortColumn] = useState<SortColumn>("day");
  const [sortDirection, setSortDirection] = useState<SortDirection>("asc");
  const [publishedOnly, setPublishedOnly] = useState(false);
  const [channelFilter, setChannelFilter] = useState<ChannelFilter>("all");
  const [channelFilterOpen, setChannelFilterOpen] = useState(false);

  const rows = useMemo(() => {
    let base: ContentItem[] = publishedOnly ? CONTENT_ITEMS.filter((i) => i.stage === "published") : CONTENT_ITEMS.slice();
    if (channelFilter !== "all") base = base.filter((i) => i.channel === channelFilter);
    const sorted = base.sort((a, b) => {
      let cmp = 0;
      if (sortColumn === "title") cmp = a.title.localeCompare(b.title);
      else if (sortColumn === "channel") cmp = CHANNEL_META[a.channel].label.localeCompare(CHANNEL_META[b.channel].label);
      else if (sortColumn === "stage") cmp = STAGE_META[a.stage].order - STAGE_META[b.stage].order;
      else cmp = a.day - b.day;
      return sortDirection === "asc" ? cmp : -cmp;
    });
    return sorted;
  }, [publishedOnly, channelFilter, sortColumn, sortDirection]);

  function toggleSort(col: SortColumn) {
    if (col === sortColumn) {
      setSortDirection((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortColumn(col);
      setSortDirection("asc");
    }
  }

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-medium text-zinc-900">Content library</h2>
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <DropdownMenu
            label="Channel"
            icon={Filter}
            options={CHANNEL_FILTER_OPTIONS}
            value={channelFilter}
            onChange={setChannelFilter}
            open={channelFilterOpen}
            onOpenChange={setChannelFilterOpen}
          />
          <ToggleSwitch id="library-published-only" checked={publishedOnly} onChange={setPublishedOnly} label="Published only" />
        </div>
      </div>

      <div className="relative overflow-x-auto">
      <table className="min-w-[640px] w-full table-fixed border-collapse text-sm">
        <caption className="sr-only font-normal">
          All {CONTENT_ITEMS.length} content items across every channel and pipeline stage, sortable by column.
        </caption>
        <colgroup>
          <col style={{ width: "34%" }} />
          <col style={{ width: "17%" }} />
          <col style={{ width: "16%" }} />
          <col style={{ width: "13%" }} />
          <col style={{ width: "20%" }} />
        </colgroup>
        <thead>
          <tr className="border-b border-zinc-200">
            {COLUMNS.map((col) => {
              const active = sortColumn === col.id;
              const ariaSort = active ? (sortDirection === "asc" ? "ascending" : "descending") : "none";
              const Icon = active ? (sortDirection === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown;
              return (
                <th key={col.id} scope="col" aria-sort={ariaSort} className="py-2 pr-2 text-left align-middle">
                  <button
                    type="button"
                    onClick={() => toggleSort(col.id)}
                    className={`flex items-center gap-1 text-[11px] font-medium uppercase tracking-wide text-zinc-600 hover:text-zinc-900 ${FOCUS_RING_INSET}`}
                  >
                    {col.label}
                    <Icon aria-hidden="true" className={`size-3 shrink-0 ${active ? "text-emerald-700" : "text-zinc-500"}`} />
                  </button>
                </th>
              );
            })}
            <th scope="col" className="py-2 text-left align-middle text-[11px] font-medium uppercase tracking-wide text-zinc-600">
              Author
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={5} className="py-6 text-center font-normal text-zinc-600">
                No content matches these filters.
              </td>
            </tr>
          )}
          {rows.map((item) => {
            const Icon = CHANNEL_META[item.channel].icon;
            const author = authorById(item.authorId);
            return (
              <tr key={item.id} className="border-b border-zinc-100 last:border-b-0 hover:bg-zinc-50">
                <td className="py-2.5 pr-2 align-middle">
                  <button
                    type="button"
                    onClick={() => onPinItem(item.id)}
                    className={`block w-full min-w-0 truncate text-left font-normal text-zinc-900 hover:text-emerald-700 ${FOCUS_RING_INSET}`}
                  >
                    {item.title}
                  </button>
                </td>
                <td className="py-2.5 pr-2 align-middle">
                  <span className="flex min-w-0 items-center gap-1.5 text-zinc-700">
                    <Icon aria-hidden="true" className="size-3.5 shrink-0 text-zinc-500" />
                    <span className="block min-w-0 truncate">{CHANNEL_META[item.channel].label}</span>
                  </span>
                </td>
                <td className="py-2.5 pr-2 align-middle">
                  <StageBadge stage={item.stage} />
                </td>
                <td className="whitespace-nowrap py-2.5 pr-2 align-middle font-normal tabular-nums text-zinc-700">{formatShortDate(item.day)}</td>
                <td className="py-2.5 align-middle">
                  <span className="flex min-w-0 items-center gap-1.5 text-zinc-700">
                    <Avatar authorId={author.id} size={20} />
                    <span className="block min-w-0 truncate">{author.name}</span>
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      </div>
    </div>
  );
}
