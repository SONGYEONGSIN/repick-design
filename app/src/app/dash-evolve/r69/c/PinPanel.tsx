"use client";

// The Pinned panel — the single destination for axis (a), the persistent pin. It reads only
// `pinned` and never reaches into `PipelinePanel`'s hover state (they are different components
// with different state). Clicking a day cell or a board/calendar card sets `pinned`; nothing else
// on the page reacts to it. A day-pin's row list can re-pin to one of that day's items, which is
// still the same single `pinned` value, just changed to the other variant.

import { useId, useState } from "react";
import { ExternalLink, Pin, X } from "lucide-react";
import type { PinTarget } from "./pin";
import { CHANNEL_META, STAGE_IDS, authorById, formatFullDate, formatShortDate, itemById, itemsByDay } from "./data";
import { ACCENT_SOLID, Avatar, ChannelTag, StageBadge, Tabs } from "./ui";
import { FOCUS_RING, FOCUS_RING_INSET } from "./focus";

type DetailTab = "overview" | "activity";

export default function PinPanel({
  pinned,
  onClear,
  onPinItem,
  onToast,
}: {
  pinned: PinTarget | null;
  onClear: () => void;
  onPinItem: (id: string) => void;
  onToast: (message: string) => void;
}) {
  const headingId = useId();

  if (!pinned) {
    return (
      <div className="flex min-w-0 flex-col items-center rounded-xl border border-dashed border-zinc-200 px-4 py-8 text-center">
        <span className="flex size-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
          <Pin aria-hidden="true" className="size-5" />
        </span>
        <h2 id={headingId} className="mt-3 text-sm font-medium text-zinc-900">
          Nothing pinned yet
        </h2>
        <p className="mt-1.5 max-w-[220px] text-sm font-normal text-zinc-600">
          Click a day on the calendar, or a card on the board, to pin its details here.
        </p>
      </div>
    );
  }

  if (pinned.kind === "day") {
    const items = itemsByDay(pinned.day);
    return (
      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex min-w-0 items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-600">Day detail</p>
            <h2 className="mt-0.5 truncate text-sm font-semibold text-zinc-900">{formatFullDate(pinned.day)}</h2>
          </div>
          <button type="button" aria-label="Clear pinned day" onClick={onClear} className={`flex size-8 shrink-0 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 ${FOCUS_RING}`}>
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>
        {items.length === 0 ? (
          <p className="text-sm font-normal text-zinc-600">Nothing is planned for this day yet.</p>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {items.map((item) => {
              const meta = CHANNEL_META[item.channel];
              const Icon = meta.icon;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => onPinItem(item.id)}
                    className={`flex w-full min-w-0 items-center gap-2 rounded-md border border-zinc-100 bg-zinc-50 px-2.5 py-2 text-left hover:border-emerald-300 hover:bg-emerald-50 ${FOCUS_RING_INSET}`}
                  >
                    <Icon aria-hidden="true" className="size-4 shrink-0 text-zinc-600" />
                    <span className="block min-w-0 flex-1 truncate text-sm font-normal text-zinc-900">{item.title}</span>
                    <StageBadge stage={item.stage} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    );
  }

  const item = itemById(pinned.id);
  if (!item) {
    return (
      <div className="flex min-w-0 flex-col items-center rounded-xl border border-dashed border-zinc-200 px-4 py-8 text-center">
        <p className="text-sm font-normal text-zinc-600">That item is no longer available.</p>
        <button type="button" onClick={onClear} className={`mt-3 text-sm font-medium text-emerald-700 hover:text-emerald-800 ${FOCUS_RING}`}>
          Clear pin
        </button>
      </div>
    );
  }

  return <ItemDetail key={item.id} item={item} onClear={onClear} onToast={onToast} />;
}

function ItemDetail({
  item,
  onClear,
  onToast,
}: {
  item: NonNullable<ReturnType<typeof itemById>>;
  onClear: () => void;
  onToast: (message: string) => void;
}) {
  const [detailTab, setDetailTab] = useState<DetailTab>("overview");
  const author = authorById(item.authorId);
  const stageIndex = STAGE_IDS.indexOf(item.stage);

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <div className="flex min-w-0 items-start justify-between gap-2">
        <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-600">Content detail</p>
        <button type="button" aria-label="Clear pinned item" onClick={onClear} className={`flex size-8 shrink-0 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 ${FOCUS_RING}`}>
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>

      <h2 className="text-base font-semibold leading-snug text-zinc-900">{item.title}</h2>

      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <ChannelTag channel={item.channel} />
        <StageBadge stage={item.stage} />
      </div>

      <Tabs
        tabs={[
          { id: "overview", label: "Overview" },
          { id: "activity", label: "Activity" },
        ]}
        activeId={detailTab}
        onChange={setDetailTab}
        ariaLabel="Content detail view"
      />

      <div id="tabpanel-overview" role="tabpanel" aria-labelledby="tab-overview" hidden={detailTab !== "overview"} className="flex min-w-0 flex-col gap-3">
        <ol className="flex min-w-0 items-center gap-1" aria-label="Pipeline stage">
          {STAGE_IDS.map((s, i) => (
            <li key={s} className="flex min-w-0 flex-1 flex-col items-center gap-1">
              <span aria-hidden="true" className={`h-1.5 w-full rounded-full ${i <= stageIndex ? "bg-emerald-600" : "bg-zinc-100"}`} />
              <span className={`truncate text-[10px] font-medium ${i === stageIndex ? "text-emerald-700" : "text-zinc-500"}`}>
                {i === stageIndex ? "Now" : ""}
              </span>
            </li>
          ))}
        </ol>

        <dl className="grid grid-cols-2 gap-3 border-t border-zinc-100 pt-3 text-sm">
          <div>
            <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-600">Target date</dt>
            <dd className="mt-0.5 whitespace-nowrap font-normal tabular-nums text-zinc-900">{formatShortDate(item.day)}, 2026</dd>
          </div>
          <div>
            <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-600">Owner</dt>
            <dd className="mt-0.5 flex items-center gap-1.5 font-normal text-zinc-900">
              <Avatar authorId={author.id} size={20} />
              <span className="truncate">{author.name}</span>
            </dd>
          </div>
        </dl>
      </div>

      <div id="tabpanel-activity" role="tabpanel" aria-labelledby="tab-activity" hidden={detailTab !== "activity"}>
        <p className="text-sm font-normal text-zinc-600">No activity has been logged for this item yet in this preview.</p>
      </div>

      <div className="mt-1 flex min-w-0 flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onToast("Stage changes aren't available in this preview.")}
          className={`${ACCENT_SOLID} flex h-9 items-center gap-1.5 rounded-md px-3 text-sm font-medium ${FOCUS_RING}`}
        >
          Move to next stage
        </button>
        <button
          type="button"
          onClick={() => onToast("Opening in the full editor isn't available in this preview.")}
          className={`flex h-9 items-center gap-1.5 rounded-md border border-zinc-200 px-3 text-sm font-medium text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
        >
          <ExternalLink aria-hidden="true" className="size-3.5 shrink-0" />
          Open in editor
        </button>
      </div>
    </div>
  );
}
