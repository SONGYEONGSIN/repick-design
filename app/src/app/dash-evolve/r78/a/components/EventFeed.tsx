"use client";

import { useMemo } from "react";
import { AlertTriangle } from "lucide-react";
import { EVENT_TYPE_META, FEED_EVENTS, blockerById, type BlockerId, type EventType, type Period } from "../lib/data";
import { EVENT_ICON } from "../lib/icons";
import { AVATAR_STYLES, MUTED, MOTION, hashStr, initials } from "../lib/theme";

function inPeriod(recency: "today" | "week" | "month", period: Period): boolean {
  if (period === "today") return recency === "today";
  if (period === "week") return recency === "today" || recency === "week";
  return true; // "month" shows everything — today + week events already happened this month too
}

const TYPE_TINT: Record<EventType, string> = {
  signup: "bg-blue-50 text-blue-700",
  activated: "bg-blue-50 text-blue-700",
  invited: "bg-blue-50 text-blue-700",
  threshold: "bg-blue-600 text-white",
  quiet: "bg-zinc-900 text-white",
};

export function EventFeed({
  period,
  activeType,
  pinnedBlockerId,
}: {
  period: Period;
  activeType: EventType | null;
  pinnedBlockerId: BlockerId | null;
}) {
  // Reads: `period` and `activeType` filter which rows render at all. `pinnedBlockerId` never
  // removes a row — it only adds a highlight ring + "Matches" tag to rows whose stalledAtStage
  // matches, so pinning a blocker narrows attention without narrowing the list itself.
  const rows = useMemo(
    () => FEED_EVENTS.filter((e) => inPeriod(e.recency, period) && (activeType === null || e.type === activeType)),
    [period, activeType],
  );

  const pinnedBlocker = pinnedBlockerId ? blockerById(pinnedBlockerId) : null;

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-semibold text-zinc-900">Activation events</h2>
        <p className="text-xs font-normal tabular-nums text-zinc-500" aria-live="polite">
          {rows.length} of {FEED_EVENTS.length} events
        </p>
      </div>

      {pinnedBlocker && (
        <p className="mt-2 flex items-center gap-1.5 text-xs font-normal text-zinc-600" aria-live="polite">
          <AlertTriangle className="h-3 w-3 shrink-0 text-zinc-500" aria-hidden="true" />
          Highlighting events that stalled at “{pinnedBlocker.label}” — list isn’t filtered, just marked.
        </p>
      )}

      <ol className="mt-3 flex flex-col">
        {rows.length === 0 && (
          <li className="rounded-lg border border-dashed border-zinc-200 px-4 py-8 text-center text-sm font-normal text-zinc-500">
            No events match this filter yet.
          </li>
        )}
        {rows.map((e) => {
          const Icon = EVENT_ICON[e.type];
          const isPinnedMatch = pinnedBlockerId !== null && e.stalledAtStage === pinnedBlockerId;
          const avatarStyle = AVATAR_STYLES[hashStr(e.company) % AVATAR_STYLES.length];
          return (
            <li
              key={e.id}
              className={`flex gap-3 border-b border-zinc-100 px-1 py-3.5 last:border-0 sm:px-2 ${MOTION} ${
                isPinnedMatch ? "rounded-lg bg-blue-50/60 ring-1 ring-inset ring-blue-200" : ""
              }`}
            >
              <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${TYPE_TINT[e.type]}`}>
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                  <p className="flex min-w-0 items-center gap-2 text-sm font-medium text-zinc-900">
                    <span
                      aria-hidden="true"
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold ${avatarStyle}`}
                    >
                      {initials(e.company)}
                    </span>
                    <span className="min-w-0 truncate">{e.company}</span>
                    <span className={`shrink-0 text-xs font-normal ${MUTED}`}>{e.plan}</span>
                  </p>
                  <time className={`shrink-0 whitespace-nowrap text-xs font-normal tabular-nums ${MUTED}`}>{e.timestamp}</time>
                </div>
                <p className="mt-0.5 text-sm font-normal text-zinc-700">
                  <span className="font-medium text-zinc-900">{EVENT_TYPE_META[e.type].label}</span> — {e.detail}
                </p>
                <p className={`mt-0.5 text-xs font-normal ${MUTED}`}>{e.user}</p>
                {isPinnedMatch && (
                  <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-0.5 text-[11px] font-medium text-blue-800">
                    Matches pinned blocker
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function typeCounts(): Record<EventType, number> {
  const base: Record<EventType, number> = { signup: 0, activated: 0, invited: 0, threshold: 0, quiet: 0 };
  for (const e of FEED_EVENTS) base[e.type] += 1;
  return base;
}
