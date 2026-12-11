"use client";

// Kanban board, the alternate protagonist view. Columns wrap at narrower widths
// (`grid-cols-1 sm:grid-cols-2 xl:grid-cols-5`) rather than scrolling horizontally as one wide
// row, and each column owns its own `max-height` + independent `overflow-y-auto` — so the page
// never needs an `overflow-x-auto` wrapper for the board at all. Like `CalendarView`, this
// component takes no selection state, only an outward `onPinItem` setter: clicking a card can
// never change how the board itself renders.

import { CHANNEL_META, STAGE_IDS, STAGE_META, formatShortDate, itemsByStage } from "./data";
import { Avatar } from "./ui";
import { FOCUS_RING } from "./focus";

export default function BoardView({ onPinItem }: { onPinItem: (id: string) => void }) {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
      <h2 className="sr-only font-medium">Pipeline stages</h2>
      {STAGE_IDS.map((stage) => {
        const items = itemsByStage(stage);
        return (
          <div key={stage} className="flex min-w-0 flex-col rounded-xl border border-zinc-200 bg-zinc-50">
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-zinc-200 px-3 py-2.5">
              <h3 className="truncate text-sm font-semibold text-zinc-900">{STAGE_META[stage].label}</h3>
              <span className="shrink-0 rounded-full bg-zinc-200 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-zinc-700">
                {items.length}
              </span>
            </div>
            <div className="flex max-h-[560px] min-w-0 flex-1 flex-col gap-2 overflow-y-auto p-2">
              {items.length === 0 && <p className="px-1.5 py-3 text-center text-xs font-normal text-zinc-600">No items in this stage.</p>}
              {items.map((item) => {
                const Icon = CHANNEL_META[item.channel].icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onPinItem(item.id)}
                    aria-label={`${item.title}, ${CHANNEL_META[item.channel].label}, due ${formatShortDate(item.day)}. Pin this item.`}
                    className={`flex min-w-0 flex-col gap-1.5 rounded-lg border border-zinc-200 bg-white p-2.5 text-left shadow-sm hover:border-emerald-300 hover:shadow ${FOCUS_RING}`}
                  >
                    <span className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-zinc-600">
                      <Icon aria-hidden="true" className="size-3.5 shrink-0" />
                      <span className="truncate">{CHANNEL_META[item.channel].label}</span>
                    </span>
                    <span className="line-clamp-2 text-sm font-medium text-zinc-900">{item.title}</span>
                    <span className="flex min-w-0 items-center justify-between gap-2">
                      <span className="whitespace-nowrap text-xs font-normal tabular-nums text-zinc-500">{formatShortDate(item.day)}</span>
                      <Avatar authorId={item.authorId} size={20} />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
