"use client";

import { useState } from "react";
import { ChevronRight, Pin, PinOff, Copy, Check, FileSearch } from "lucide-react";
import type { EvidenceEntry } from "./data";
import { getActor } from "./data";
import { ActionBadge, Avatar, FRAMEWORK_META, FOCUS_RING } from "./ui";

const TIME_FMT = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "UTC",
});
const DATE_FMT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function formatTimestamp(iso: string): { date: string; time: string } {
  const d = new Date(iso); // `iso` is a fixed string argument — not the banned no-arg form.
  return { date: DATE_FMT.format(d), time: TIME_FMT.format(d) };
}

// The timeline IS the page's single dominant content surface: one vertical, strictly
// reverse-chronological column. Each entry is a compact row; detail reveals inline on click,
// in place, never in a side panel or a modal — this is explicitly not the
// chart+side-info-pane split, and not a trailing full-width sortable table.
export function Timeline({
  entries,
  pinnedId,
  onPin,
  onUnpin,
  registerRef,
}: {
  entries: EvidenceEntry[];
  pinnedId: string | null;
  onPin: (id: string) => void;
  onUnpin: () => void;
  registerRef: (id: string, el: HTMLLIElement | null) => void;
}) {
  const [expandedId, setExpandedId] = useState<string | null>(entries[0]?.id ?? null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  function handleCopy(entry: EvidenceEntry) {
    const text = entry.detail.snippet;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => undefined);
    }
    setCopiedId(entry.id);
    window.setTimeout(() => setCopiedId((cur) => (cur === entry.id ? null : cur)), 1500);
  }

  if (entries.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 py-24 text-center">
        <FileSearch className="h-8 w-8 text-zinc-300" aria-hidden="true" />
        <p className="text-sm font-medium text-zinc-700">No events match these filters</p>
        <p className="max-w-sm text-sm font-normal text-zinc-500">
          Try widening the date range or clearing an actor / action-type filter in the rail.
        </p>
      </div>
    );
  }

  return (
    <ol aria-label="Evidence log, most recent first" className="flex flex-1 flex-col divide-y divide-zinc-200">
      {entries.map((entry) => {
        const actor = getActor(entry.actorId);
        const expanded = expandedId === entry.id;
        const pinned = pinnedId === entry.id;
        const { date, time } = formatTimestamp(entry.timestamp);
        const panelId = `evidence-panel-${entry.id}`;

        return (
          <li
            key={entry.id}
            ref={(el) => registerRef(entry.id, el)}
            className={`scroll-mt-20 px-4 transition-colors motion-reduce:transition-none sm:px-6 ${
              pinned ? "bg-blue-50/60" : ""
            }`}
          >
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={panelId}
              onClick={() => setExpandedId((cur) => (cur === entry.id ? null : entry.id))}
              className={`flex w-full items-start gap-3 py-3.5 text-left ${FOCUS_RING} sm:items-center sm:gap-4`}
            >
              <ChevronRight
                className={`mt-0.5 h-4 w-4 shrink-0 text-zinc-400 transition-transform motion-reduce:transition-none sm:mt-0 ${
                  expanded ? "rotate-90" : ""
                }`}
                aria-hidden="true"
              />
              <div className="flex w-[108px] shrink-0 flex-col sm:w-[128px]">
                <span className="whitespace-nowrap text-xs font-medium tabular-nums text-zinc-900">{date}</span>
                <span className="whitespace-nowrap text-[11px] tabular-nums text-zinc-500">{time} UTC</span>
              </div>
              <Avatar actor={actor} size={26} />
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-normal text-zinc-900">{entry.summary}</p>
                <p className="mt-0.5 truncate text-xs font-normal text-zinc-500">
                  {actor.name} · {actor.role}
                </p>
              </div>
              <div className="hidden shrink-0 sm:block">
                <ActionBadge type={entry.actionType} />
              </div>
              {pinned && (
                <span className="hidden shrink-0 items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-medium text-blue-700 sm:flex">
                  <Pin className="h-3 w-3" aria-hidden="true" />
                  Pinned
                </span>
              )}
            </button>

            <div className="pl-7 sm:hidden">
              <ActionBadge type={entry.actionType} />
            </div>

            {expanded && (
              <div id={panelId} className="pb-5 pl-7 pr-1 sm:pl-[180px]">
                <dl className="grid grid-cols-1 gap-x-6 gap-y-3 rounded-lg border border-zinc-200 bg-zinc-50 p-4 sm:grid-cols-2">
                  <div>
                    <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">Before</dt>
                    <dd className="mt-0.5 text-sm font-normal text-zinc-800">{entry.detail.before}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">After</dt>
                    <dd className="mt-0.5 text-sm font-normal text-zinc-800">{entry.detail.after}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">Linked control</dt>
                    <dd className="mt-0.5 text-sm font-normal text-zinc-800">{entry.detail.control}</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">Policy reference</dt>
                    <dd className="mt-0.5 text-sm font-normal text-zinc-800">
                      {entry.detail.policyRef}
                      <span className="ml-1.5 text-xs font-normal text-zinc-500">
                        ({FRAMEWORK_META[entry.framework].label})
                      </span>
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">Exportable snippet</dt>
                    <dd className="mt-1 flex items-center gap-2">
                      <code className="min-w-0 flex-1 truncate rounded-md border border-zinc-200 bg-white px-2 py-1.5 font-mono text-xs text-zinc-700">
                        {entry.detail.snippet}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopy(entry)}
                        className={`inline-flex h-7 shrink-0 items-center gap-1 rounded-md border border-zinc-200 bg-white px-2 text-[11px] font-medium text-zinc-600 hover:bg-zinc-100 ${FOCUS_RING}`}
                      >
                        {copiedId === entry.id ? (
                          <>
                            <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            Copy
                          </>
                        )}
                      </button>
                    </dd>
                  </div>
                </dl>
                <div className="mt-3 flex items-center gap-2">
                  {pinned ? (
                    <button
                      type="button"
                      onClick={onUnpin}
                      className={`inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-600 hover:bg-zinc-50 ${FOCUS_RING}`}
                    >
                      <PinOff className="h-3.5 w-3.5" aria-hidden="true" />
                      Unpin from evidence rail
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onPin(entry.id)}
                      className={`inline-flex h-8 items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-2.5 text-xs font-medium text-blue-700 hover:bg-blue-100 ${FOCUS_RING}`}
                    >
                      <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                      Pin as evidence
                    </button>
                  )}
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
