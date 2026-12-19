"use client";

// Pipeline snapshot — KPI tiles, a published-trend sparkline, and a per-channel mix list. This
// component owns one piece of state, `hoveredChannel`, and nothing else: it never reads or writes
// the page's `pinned` selection. That is axis (b) from the brief — an ephemeral hover/focus state,
// local to this one widget, revealed as an inline expansion in normal document flow (never an
// absolutely-positioned floating tooltip, so it can never contribute to a table/board's
// `scrollWidth`) and cleared on blur/mouse-leave.

import { useState } from "react";
import { CalendarCheck2, CheckCircle2, Clock3, Rows3 } from "lucide-react";
import {
  CHANNEL_MAX_TOTAL,
  CHANNEL_META,
  CHANNEL_STATS,
  CONTENT_ITEMS,
  IN_REVIEW_COUNT,
  OVERDUE_REVIEW_COUNT,
  PUBLISHED_THIS_MONTH,
  PUBLISHED_WEEKLY_TREND,
  SCHEDULED_THIS_WEEK,
} from "./data";
import { ACCENT_TEXT, ProgressBar, Sparkline } from "./ui";
import { FOCUS_RING_INSET } from "./focus";

const MONTH_COMPLETION_PCT = Math.round((PUBLISHED_THIS_MONTH / CONTENT_ITEMS.length) * 100);

const KPI_TILES = [
  { label: "Scheduled this week", value: SCHEDULED_THIS_WEEK, icon: CalendarCheck2 },
  { label: "In review", value: IN_REVIEW_COUNT, icon: Rows3 },
  { label: "Published this month", value: PUBLISHED_THIS_MONTH, icon: CheckCircle2 },
  { label: "Overdue review", value: OVERDUE_REVIEW_COUNT, icon: Clock3 },
];

export default function PipelinePanel() {
  const [hoveredChannel, setHoveredChannel] = useState<string | null>(null);
  const trendLatest = PUBLISHED_WEEKLY_TREND[PUBLISHED_WEEKLY_TREND.length - 1];
  const trendFirst = PUBLISHED_WEEKLY_TREND[0];

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div>
        <h2 className="text-sm font-medium text-zinc-900">Pipeline snapshot</h2>
        <div className="mt-3 grid grid-cols-2 gap-2.5">
          {KPI_TILES.map((tile) => {
            const Icon = tile.icon;
            return (
              <div key={tile.label} className="min-w-0 rounded-lg bg-zinc-50 p-3">
                <Icon aria-hidden="true" className="size-4 text-zinc-600" />
                <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-900">{tile.value}</p>
                <p className="mt-0.5 truncate text-[11px] font-medium uppercase tracking-wide text-zinc-600">{tile.label}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <div className="flex min-w-0 items-center justify-between gap-2">
          <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-600">Month completion</p>
          <span className="shrink-0 text-xs font-medium tabular-nums text-zinc-900">{MONTH_COMPLETION_PCT}%</span>
        </div>
        <div className="mt-2">
          <ProgressBar value={MONTH_COMPLETION_PCT} label={`${MONTH_COMPLETION_PCT}% of this month's content is published`} />
        </div>
      </div>

      <div className="border-t border-zinc-100 pt-4">
        <div className="flex min-w-0 items-center justify-between gap-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-600">Published trend</p>
          <span className="shrink-0 text-xs font-normal text-zinc-500">last 5 weeks</span>
        </div>
        <div className="mt-2 flex min-w-0 items-end justify-between gap-3">
          <p className="text-2xl font-semibold tabular-nums text-zinc-900">{trendLatest}</p>
          <Sparkline
            values={PUBLISHED_WEEKLY_TREND}
            ariaLabel={`Posts published per week across November, from ${trendFirst} to ${trendLatest}`}
            className={ACCENT_TEXT}
          />
        </div>
      </div>

      <div className="border-t border-zinc-100 pt-4">
        <div className="flex min-w-0 items-center justify-between gap-2">
          <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-600">Channel mix</p>
          <span className="hidden shrink-0 text-xs font-normal text-zinc-500 sm:inline">Hover a channel for the breakdown</span>
        </div>
        <ul className="mt-2 flex flex-col gap-2.5">
          {CHANNEL_STATS.map((stat) => {
            const meta = CHANNEL_META[stat.id];
            const Icon = meta.icon;
            const open = hoveredChannel === stat.id;
            const widthPct = Math.round((stat.total / CHANNEL_MAX_TOTAL) * 100);
            const publishedPct = stat.total === 0 ? 0 : Math.round((stat.published / stat.total) * 100);
            return (
              <li key={stat.id}>
                <button
                  type="button"
                  onMouseEnter={() => setHoveredChannel(stat.id)}
                  onMouseLeave={() => setHoveredChannel((c) => (c === stat.id ? null : c))}
                  onFocus={() => setHoveredChannel(stat.id)}
                  onBlur={() => setHoveredChannel((c) => (c === stat.id ? null : c))}
                  aria-expanded={open}
                  aria-describedby={open ? `channel-detail-${stat.id}` : undefined}
                  className={`w-full rounded-md px-1 py-1 text-left ${FOCUS_RING_INSET}`}
                >
                  <div className="flex min-w-0 items-center gap-2">
                    <Icon aria-hidden="true" className="size-3.5 shrink-0 text-zinc-600" />
                    <span className="min-w-0 flex-1 truncate text-sm font-normal text-zinc-700">{meta.label}</span>
                    <span className="shrink-0 text-xs font-normal tabular-nums text-zinc-500">{stat.total} items</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full min-w-0 overflow-hidden rounded-full bg-zinc-100" style={{ width: `${widthPct}%` }}>
                    <div className="h-full rounded-full bg-emerald-600" style={{ width: `${publishedPct}%` }} />
                  </div>
                  {open && (
                    <div id={`channel-detail-${stat.id}`} className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-xs font-normal text-zinc-600">
                      <span>
                        Published <span className="font-medium tabular-nums text-zinc-900">{stat.published}</span>
                      </span>
                      <span>
                        Scheduled <span className="font-medium tabular-nums text-zinc-900">{stat.scheduled}</span>
                      </span>
                      <span>
                        Of total <span className="font-medium tabular-nums text-zinc-900">{publishedPct}%</span>
                      </span>
                    </div>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
