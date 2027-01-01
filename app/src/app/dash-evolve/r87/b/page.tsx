"use client";

/**
 * Custody — repick's internal listing-authentication & trust-signal console.
 *
 * Selection fan-out trace (read before touching state below):
 *
 * 1. `window_` (1h / 24h / 7d) is read by BOTH the signal-feed list AND the
 *    signal-rate chart's buckets — a deliberate single shared axis: both
 *    surfaces describe the same observation period, so they are *supposed*
 *    to move together.
 * 2. `pinnedEventId` (a feed card's pin button) is read ONLY by the
 *    Inspector panel. It does NOT touch the review queue table and does NOT
 *    touch the chart — pinning a different signal never re-filters the
 *    queue or re-buckets the chart.
 * 3. `queueStatusFilter` / `queueSort` on the review queue table are local
 *    to that table, pull from the *entire* fixture (not `window_`-scoped),
 *    and never touch the feed, the chart, or the inspector.
 * 4. The chart's own hover/focus crosshair (see SignalChart.tsx) is local,
 *    component-scoped state — it is never lifted here and never persisted.
 *
 * Deliberately NOT connected: pinning a feed card does not filter the
 * review queue to that listing, and sorting the queue does not move the
 * pin. Each surface owns exactly one axis — two independently-scoped axes
 * (the queue, and the chart's own hover) sit beside the one intentionally
 * shared axis (the window).
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, Pin, PinOff } from "lucide-react";
import {
  FEED_EVENTS,
  SEVERITY_LABEL,
  SIGNAL_LABEL,
  STATUS_LABEL,
  WINDOW_LABEL,
  bucketize,
  eventsInWindow,
  relativeAge,
  severityTotals,
  type EventStatus,
  type Severity,
  type Window as TimeWindow,
} from "./data";
import { DISPLAY_STYLE, FOCUS_RING, formatInt, formatPct } from "./lib";
import {
  Avatar,
  Badge,
  Card,
  CommandPalette,
  SegmentedControl,
  Sidebar,
  Topbar,
  type CommandAction,
  type Tone,
} from "./components";
import { SignalChart } from "./SignalChart";

type QueueSortKey = "confidence" | "severity" | "status";
type SortDir = "asc" | "desc";
type QueueStatusFilter = "all" | EventStatus;

const WINDOW_OPTIONS: { value: TimeWindow; label: string }[] = [
  { value: "1h", label: "1h" },
  { value: "24h", label: "24h" },
  { value: "7d", label: "7d" },
];

const QUEUE_STATUS_OPTIONS: { value: QueueStatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "reviewing", label: "Reviewing" },
  { value: "escalated", label: "Escalated" },
  { value: "cleared", label: "Cleared" },
];

const SEVERITY_ORDER: Severity[] = ["critical", "high", "medium", "low"];
const STATUS_ORDER: EventStatus[] = ["escalated", "open", "reviewing", "cleared"];
const SEVERITY_TONE: Record<Severity, Tone> = { critical: "critical", high: "high", medium: "medium", low: "low" };
const STATUS_TONE: Record<EventStatus, Tone> = { open: "open", reviewing: "reviewing", cleared: "cleared", escalated: "escalated" };

const FEED_PAGE_SIZE = 6;

export default function Page() {
  const [activeNavId, setActiveNavId] = useState("feed");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [window_, setWindow] = useState<TimeWindow>("24h");
  const [pinnedEventId, setPinnedEventId] = useState<string | null>(FEED_EVENTS[0]?.id ?? null);
  const [feedVisibleCount, setFeedVisibleCount] = useState(FEED_PAGE_SIZE);
  const [queueStatusFilter, setQueueStatusFilter] = useState<QueueStatusFilter>("all");
  const [queueSortKey, setQueueSortKey] = useState<QueueSortKey>("confidence");
  const [queueSortDir, setQueueSortDir] = useState<SortDir>("desc");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const searchButtonRef = useRef<HTMLButtonElement | null>(null);

  // The feed's own pagination resets whenever the shared window changes —
  // the underlying list is a different slice of the fixture, so "page 2"
  // of the old list would be a meaningless position in the new one.
  // Adjusted during render via a state-mirror (not a ref -- this repo's
  // lint config also forbids reading/writing ref.current during render)
  // and not inside an effect, per React's own "adjust state during render"
  // guidance.
  const [prevWindow, setPrevWindow] = useState(window_);
  if (prevWindow !== window_) {
    setPrevWindow(window_);
    if (feedVisibleCount !== FEED_PAGE_SIZE) setFeedVisibleCount(FEED_PAGE_SIZE);
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen(true);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const windowEvents = useMemo(() => eventsInWindow(window_), [window_]);
  const buckets = useMemo(() => bucketize(windowEvents, window_), [windowEvents, window_]);

  const openWindowEvents = useMemo(() => windowEvents.filter((e) => e.status !== "cleared"), [windowEvents]);
  const riskSummary = useMemo(() => severityTotals(openWindowEvents), [openWindowEvents]);

  const feedSorted = useMemo(() => [...windowEvents].sort((a, b) => a.minutesAgo - b.minutesAgo), [windowEvents]);
  const feedVisible = feedSorted.slice(0, feedVisibleCount);

  const pinnedEvent = FEED_EVENTS.find((e) => e.id === pinnedEventId) ?? null;
  const relatedToPinned = pinnedEvent ? FEED_EVENTS.filter((e) => e.listingId === pinnedEvent.listingId && e.id !== pinnedEvent.id) : [];

  const queueVisible = useMemo(() => {
    const filtered = queueStatusFilter === "all" ? FEED_EVENTS : FEED_EVENTS.filter((e) => e.status === queueStatusFilter);
    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (queueSortKey === "confidence") cmp = a.confidence - b.confidence;
      else if (queueSortKey === "severity") cmp = SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity);
      else cmp = STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status);
      return queueSortDir === "asc" ? cmp : -cmp;
    });
  }, [queueStatusFilter, queueSortKey, queueSortDir]);

  function toggleQueueSort(key: QueueSortKey) {
    if (queueSortKey === key) setQueueSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setQueueSortKey(key);
      setQueueSortDir("desc");
    }
  }

  const commandActions: CommandAction[] = [
    { id: "nav-feed", label: "Go to Signal feed", onRun: () => setActiveNavId("feed") },
    { id: "nav-queue", label: "Go to Review queue", onRun: () => setActiveNavId("queue") },
    { id: "window-1h", label: "Set observation window to last hour", onRun: () => setWindow("1h") },
    { id: "window-7d", label: "Set observation window to last 7 days", onRun: () => setWindow("7d") },
    { id: "filter-open", label: "Filter review queue: open only", onRun: () => setQueueStatusFilter("open") },
    { id: "filter-escalated", label: "Filter review queue: escalated only", onRun: () => setQueueStatusFilter("escalated") },
    { id: "clear-pin", label: "Clear pinned signal", onRun: () => setPinnedEventId(null) },
  ];

  return (
    <div className="min-h-dvh bg-zinc-950 lg:flex">
      <Sidebar activeNavId={activeNavId} onNavigate={setActiveNavId} drawerOpen={drawerOpen} onCloseDrawer={() => setDrawerOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-violet-400 focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-zinc-950"
        >
          Skip to main content
        </a>
        <Topbar
          onOpenDrawer={() => setDrawerOpen(true)}
          onOpenPalette={() => setPaletteOpen(true)}
          searchButtonRef={searchButtonRef}
          unreadCount={2}
          onPrimaryAction={() => setQueueStatusFilter("open")}
        />

        <main id="main-content" className="mx-auto w-full min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-[1700px] min-w-0 flex-col gap-6">
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <h1 style={DISPLAY_STYLE} className="truncate text-xl font-bold text-zinc-50">
                  Signal feed
                </h1>
                <p className="mt-0.5 text-sm font-normal text-zinc-400">Live authenticity, pricing, and account-risk signals on incoming listings.</p>
              </div>
              <SegmentedControl ariaLabel="Observation window" options={WINDOW_OPTIONS} value={window_} onChange={setWindow} />
            </div>

            {/* ── risk summary — always-visible, never hover-gated; breakdown sums exactly to the total shown ── */}
            <Card className="p-5 sm:p-6">
              <div className="flex min-w-0 flex-wrap items-end justify-between gap-6">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                    Unresolved signals, {WINDOW_LABEL[window_].toLowerCase()}
                  </p>
                  <p className="mt-1 text-4xl font-bold tabular-nums text-zinc-50">{formatInt(riskSummary.total)}</p>
                  <p className="mt-1 text-sm font-normal text-zinc-400">
                    <span className="font-medium tabular-nums text-rose-300">{riskSummary.bySeverity.critical}</span> at critical severity, awaiting
                    review
                  </p>
                </div>
                <div className="flex min-w-0 flex-wrap gap-4">
                  {SEVERITY_ORDER.map((sev) => (
                    <div key={sev} className="min-w-[6.5rem]">
                      <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">{SEVERITY_LABEL[sev]}</p>
                      <p className="mt-0.5 text-lg font-bold tabular-nums text-zinc-50">{riskSummary.bySeverity[sev]}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            <div className="grid min-w-0 grid-cols-1 gap-6 lg:grid-cols-12">
              {/* ── feed — the page's visual and functional center ── */}
              <Card className="min-w-0 p-5 sm:p-6 lg:col-span-7">
                <div className="mb-4 flex min-w-0 items-center justify-between gap-3">
                  <h2 className="text-sm font-bold text-zinc-50">Recent activity</h2>
                  <p className="text-xs font-normal text-zinc-400">
                    {formatInt(feedSorted.length)} signal{feedSorted.length === 1 ? "" : "s"} in window
                  </p>
                </div>

                {feedSorted.length === 0 ? (
                  <p className="py-10 text-center text-sm font-normal text-zinc-400">No signals in this window.</p>
                ) : (
                  <ul className="flex min-w-0 flex-col gap-3">
                    {feedVisible.map((event) => {
                      const isPinned = event.id === pinnedEventId;
                      return (
                        <li key={event.id}>
                          <div
                            className={`flex min-w-0 flex-col gap-3 rounded-lg border p-3.5 sm:flex-row sm:items-start ${
                              isPinned ? "border-violet-400/50 bg-violet-500/[0.06]" : "border-white/10"
                            }`}
                          >
                            <div className="flex min-w-0 flex-1 flex-col gap-2">
                              <div className="flex min-w-0 flex-wrap items-center gap-2">
                                <Badge tone={SEVERITY_TONE[event.severity]}>{SEVERITY_LABEL[event.severity]}</Badge>
                                <Badge tone={STATUS_TONE[event.status]}>{STATUS_LABEL[event.status]}</Badge>
                                <span className="text-xs font-normal text-zinc-400">{SIGNAL_LABEL[event.signalType]}</span>
                              </div>
                              <p className="truncate text-sm font-medium text-zinc-100">{event.title}</p>
                              <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs font-normal text-zinc-400">
                                <span className="truncate">
                                  {event.category} · <span className="tabular-nums">{event.listingId}</span>
                                </span>
                                <span className="flex items-center gap-1.5">
                                  <Avatar initials={event.actor.initials} automated={event.actor.automated} />
                                  {event.actor.name}
                                </span>
                                <span className="tabular-nums">{relativeAge(event.minutesAgo)}</span>
                                <span className="tabular-nums">Confidence {formatPct(event.confidence)}</span>
                              </div>
                            </div>
                            <button
                              type="button"
                              aria-pressed={isPinned}
                              aria-label={isPinned ? `Unpin ${event.title}` : `Pin ${event.title} to inspector`}
                              onClick={() => setPinnedEventId(isPinned ? null : event.id)}
                              className={`${FOCUS_RING} flex h-8 w-8 shrink-0 items-center justify-center self-start rounded-md ${
                                isPinned ? "bg-violet-500/15 text-violet-300 hover:bg-violet-500/25" : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
                              }`}
                            >
                              {isPinned ? <PinOff className="h-4 w-4" aria-hidden="true" /> : <Pin className="h-4 w-4" aria-hidden="true" />}
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}

                {feedVisibleCount < feedSorted.length ? (
                  <div className="mt-4 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setFeedVisibleCount((c) => c + FEED_PAGE_SIZE)}
                      className={`${FOCUS_RING} rounded-lg border border-white/10 px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-white/5`}
                    >
                      Show more ({formatInt(feedSorted.length - feedVisibleCount)} remaining)
                    </button>
                  </div>
                ) : null}
              </Card>

              {/* ── side rail: dominant visualization + inspector, both min-w-0 ── */}
              <div className="flex min-w-0 flex-col gap-6 lg:col-span-5">
                <Card className="min-w-0 p-5 sm:p-6">
                  <div className="mb-1 flex min-w-0 items-center justify-between gap-3">
                    <h2 className="text-sm font-bold text-zinc-50">Signal rate</h2>
                  </div>
                  <p className="mb-3 text-xs font-normal text-zinc-400">By severity, {WINDOW_LABEL[window_].toLowerCase()}</p>
                  <SignalChart buckets={buckets} windowLabel={WINDOW_LABEL[window_]} />
                </Card>

                <Card className="min-w-0 p-5 sm:p-6">
                  <h2 className="text-sm font-bold text-zinc-50">Inspector</h2>
                  {pinnedEvent ? (
                    <div className="mt-3 flex min-w-0 flex-col gap-4">
                      <div>
                        <p className="truncate text-sm font-medium text-zinc-100">{pinnedEvent.title}</p>
                        <p className="truncate text-xs font-normal text-zinc-400">
                          {pinnedEvent.category} · <span className="tabular-nums">{pinnedEvent.listingId}</span>
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone={SEVERITY_TONE[pinnedEvent.severity]}>{SEVERITY_LABEL[pinnedEvent.severity]}</Badge>
                        <Badge tone={STATUS_TONE[pinnedEvent.status]}>{STATUS_LABEL[pinnedEvent.status]}</Badge>
                      </div>
                      <dl className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <dt className="font-medium uppercase tracking-wide text-[11px] text-zinc-400">Signal</dt>
                          <dd className="mt-0.5 font-normal text-zinc-200">{SIGNAL_LABEL[pinnedEvent.signalType]}</dd>
                        </div>
                        <div>
                          <dt className="font-medium uppercase tracking-wide text-[11px] text-zinc-400">Confidence</dt>
                          <dd className="mt-0.5 font-normal tabular-nums text-zinc-200">{formatPct(pinnedEvent.confidence)}</dd>
                        </div>
                        <div className="col-span-2">
                          <dt className="font-medium uppercase tracking-wide text-[11px] text-zinc-400">Raised by</dt>
                          <dd className="mt-1 flex items-center gap-1.5 font-normal text-zinc-200">
                            <Avatar initials={pinnedEvent.actor.initials} automated={pinnedEvent.actor.automated} />
                            {pinnedEvent.actor.name}
                          </dd>
                        </div>
                      </dl>
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">Other signals on this listing</p>
                        {relatedToPinned.length === 0 ? (
                          <p className="mt-1 text-sm font-normal text-zinc-400">None recorded.</p>
                        ) : (
                          <ul className="mt-1.5 flex flex-col gap-1.5">
                            {relatedToPinned.map((e) => (
                              <li key={e.id} className="flex min-w-0 items-center justify-between gap-2 text-xs">
                                <span className="min-w-0 truncate text-zinc-300">{SIGNAL_LABEL[e.signalType]}</span>
                                <Badge tone={SEVERITY_TONE[e.severity]}>{SEVERITY_LABEL[e.severity]}</Badge>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  ) : (
                    <p className="mt-3 text-sm font-normal text-zinc-400">Pin a signal in the feed to inspect it here.</p>
                  )}
                </Card>
              </div>
            </div>

            {/* ── review queue — independent filter/sort, pulls the full fixture, untouched by window or pin ── */}
            <Card className="flex min-w-0 flex-col overflow-hidden">
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
                <h2 className="text-sm font-bold text-zinc-50">Review queue</h2>
                <SegmentedControl ariaLabel="Queue status filter" options={QUEUE_STATUS_OPTIONS} value={queueStatusFilter} onChange={setQueueStatusFilter} />
              </div>

              {/* mobile (<lg): stacked cards instead of a cramped fixed-width table —
                  this page's one local scroller is the feed's own "Show more" pager, so the
                  queue reflows here instead of adding a second horizontal scroller. */}
              <div className="flex min-w-0 flex-col gap-3 p-4 lg:hidden">
                {queueVisible.length === 0 ? (
                  <p className="py-6 text-center text-sm font-normal text-zinc-400">No signals match this filter.</p>
                ) : (
                  queueVisible.map((e) => (
                    <div key={e.id} className="flex min-w-0 flex-col gap-2 rounded-lg border border-white/10 p-3.5">
                      <div className="flex min-w-0 items-center justify-between gap-2">
                        <span className="min-w-0 truncate text-sm font-medium text-zinc-100">{e.title}</span>
                        <Badge tone={STATUS_TONE[e.status]}>{STATUS_LABEL[e.status]}</Badge>
                      </div>
                      <p className="truncate text-xs font-normal text-zinc-400">
                        {e.category} · {SIGNAL_LABEL[e.signalType]}
                      </p>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 text-xs font-normal text-zinc-300">
                          <Avatar initials={e.actor.initials} automated={e.actor.automated} />
                          {e.actor.name}
                        </span>
                        <Badge tone={SEVERITY_TONE[e.severity]}>{SEVERITY_LABEL[e.severity]}</Badge>
                      </div>
                      <p className="text-xs font-normal tabular-nums text-zinc-400">Confidence {formatPct(e.confidence)}</p>
                    </div>
                  ))
                )}
              </div>

              <div className="hidden min-w-0 lg:block">
                <table className="w-full table-fixed border-collapse text-sm">
                  <caption className="sr-only">
                    Review queue, filtered to {queueStatusFilter === "all" ? "all statuses" : STATUS_LABEL[queueStatusFilter as EventStatus]}, sorted by{" "}
                    {queueSortKey}.
                  </caption>
                  <colgroup>
                    <col className="w-[28%]" />
                    <col className="w-[16%]" />
                    <col className="w-[18%]" />
                    <col className="w-[13%]" />
                    <col className="w-[12%]" />
                    <col className="w-[13%]" />
                  </colgroup>
                  <thead>
                    <tr className="border-b border-white/10 bg-white/[0.03] text-left text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                      <th scope="col" className="truncate px-5 py-2.5">
                        Listing
                      </th>
                      <th scope="col" className="truncate px-3 py-2.5">
                        Signal
                      </th>
                      <th scope="col" className="truncate px-3 py-2.5">
                        Reviewer
                      </th>
                      <th
                        scope="col"
                        aria-sort={queueSortKey === "severity" ? (queueSortDir === "asc" ? "ascending" : "descending") : "none"}
                        className="truncate px-3 py-2.5"
                      >
                        <SortButton label="Severity" active={queueSortKey === "severity"} dir={queueSortDir} onClick={() => toggleQueueSort("severity")} />
                      </th>
                      <th
                        scope="col"
                        aria-sort={queueSortKey === "confidence" ? (queueSortDir === "asc" ? "ascending" : "descending") : "none"}
                        className="truncate px-3 py-2.5"
                      >
                        <SortButton
                          label="Confidence"
                          active={queueSortKey === "confidence"}
                          dir={queueSortDir}
                          onClick={() => toggleQueueSort("confidence")}
                        />
                      </th>
                      <th
                        scope="col"
                        aria-sort={queueSortKey === "status" ? (queueSortDir === "asc" ? "ascending" : "descending") : "none"}
                        className="truncate px-5 py-2.5"
                      >
                        <SortButton label="Status" active={queueSortKey === "status"} dir={queueSortDir} onClick={() => toggleQueueSort("status")} />
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {queueVisible.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="truncate px-5 py-10 text-center text-sm font-normal text-zinc-400">
                          No signals match this filter.
                        </td>
                      </tr>
                    ) : (
                      queueVisible.map((e) => (
                        <tr key={e.id} className="border-b border-white/5 last:border-b-0 hover:bg-white/[0.02]">
                          <td className="min-w-0 px-5 py-3 text-zinc-100">
                            <span className="block truncate font-medium">{e.title}</span>
                            <span className="block truncate text-xs font-normal text-zinc-400">
                              {e.category} · <span className="tabular-nums">{e.listingId}</span>
                            </span>
                          </td>
                          <td className="min-w-0 px-3 py-3 text-zinc-300">
                            <span className="block truncate break-words">{SIGNAL_LABEL[e.signalType]}</span>
                          </td>
                          <td className="min-w-0 px-3 py-3">
                            <span className="flex min-w-0 items-center gap-1.5 text-zinc-300">
                              <Avatar initials={e.actor.initials} automated={e.actor.automated} />
                              <span className="truncate">{e.actor.name}</span>
                            </span>
                          </td>
                          <td className="min-w-0 truncate px-3 py-3">
                            <Badge tone={SEVERITY_TONE[e.severity]}>{SEVERITY_LABEL[e.severity]}</Badge>
                          </td>
                          <td className="min-w-0 truncate px-3 py-3 font-medium tabular-nums text-zinc-100">{formatPct(e.confidence)}</td>
                          <td className="min-w-0 truncate px-5 py-3">
                            <Badge tone={STATUS_TONE[e.status]}>{STATUS_LABEL[e.status]}</Badge>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </main>
      </div>

      {paletteOpen ? (
        <CommandPalette
          onClose={() => {
            setPaletteOpen(false);
            // Return focus to the control that opened the palette — without
            // this, closing it (Escape or an action) would drop keyboard
            // focus to the document body with no visible indicator anywhere.
            searchButtonRef.current?.focus();
          }}
          actions={commandActions}
        />
      ) : null}
    </div>
  );
}

function SortButton({ label, active, dir, onClick }: { label: string; active: boolean; dir: SortDir; onClick: () => void }) {
  const Icon = active ? (dir === "asc" ? ArrowUp : ArrowDown) : ArrowUpDown;
  return (
    <button type="button" onClick={onClick} className={`${FOCUS_RING} -ml-1 flex items-center gap-1 rounded px-1 py-0.5 ${active ? "text-zinc-200" : "text-zinc-400 hover:text-zinc-200"}`}>
      {label}
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
    </button>
  );
}
