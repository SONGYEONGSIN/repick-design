"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Clock, Search, X } from "lucide-react";
import { MobileDrawer, Sidebar } from "./components/Sidebar";
import { Topbar, type TopbarNotification } from "./components/Topbar";
import { AnomalyChart } from "./components/AnomalyChart";
import { AnomalyQueue } from "./components/AnomalyQueue";
import { AnomalyInspector } from "./components/AnomalyInspector";
import { Card, CardHead, Eyebrow, InlineStat, Segmented } from "./components/ui";
import {
  ANOMALIES,
  DAY_COUNT,
  PAYOUT_DAYS,
  RANGE_OPTIONS,
  WORKSPACES,
  computeStats,
  formatCurrency,
  type Anomaly,
  type RangeDays,
} from "./lib/data";
import { NUM, TEXT_AUX, cx } from "./lib/tokens";

const INITIAL_NOTIFICATIONS: TopbarNotification[] = [
  {
    id: "n1",
    title: "New anomaly flagged — Dec 30 payout batch",
    detail: "Actual total came in $2,660 under the expected calculation. Status: open.",
    timeLabel: "18m ago",
    read: false,
  },
  {
    id: "n2",
    title: "Two open cases are past the 2-day triage target",
    detail: "Dec 20 and Dec 26 batches are still open past the usual triage target.",
    timeLabel: "1h ago",
    read: false,
  },
  {
    id: "n3",
    title: "Weekly reconciliation digest ready",
    detail: "7 anomalies closed last week with an average resolution time of 1.7 days.",
    timeLabel: "Yesterday",
    read: true,
  },
];

const RANGE_SEGMENTS = RANGE_OPTIONS.map((r) => ({ id: String(r), label: `${r}d` }));

export default function Page() {
  // --- App shell / chrome state ---
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [workspaceIndex, setWorkspaceIndex] = useState(0);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [exportNoticeOpen, setExportNoticeOpen] = useState(false);

  // --- The one real data model this page owns: the anomaly records themselves (status moves as
  // ops triages a case). Daily payout totals (PAYOUT_DAYS) are a static derived dataset — the
  // dollar deltas never change, only the triage status on top of them does. ---
  const [anomalies, setAnomalies] = useState<Anomaly[]>(ANOMALIES);

  // --- Time-range toggle: recomputes which slice of the 90-day window the chart draws. ---
  const [rangeDays, setRangeDays] = useState<RangeDays>(60);

  // Selection architecture (fixed pattern): the chart and the queue list are only ever handed this
  // raw id, for self-highlighting their own pinned row/point. The fully-resolved Anomaly object is
  // resolved once, here, and threaded into exactly one consumer: AnomalyInspector below.
  const [pinnedAnomalyId, setPinnedAnomalyId] = useState<string | null>(null);

  const mobileNavTriggerRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const exportTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const closeMobileNav = useCallback(() => {
    setMobileNavOpen(false);
    mobileNavTriggerRef.current?.focus();
  }, []);

  const focusSearch = useCallback(() => {
    searchInputRef.current?.focus();
  }, []);

  // Global ⌘K focuses the one search field this console has — no separate command palette.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        focusSearch();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [focusSearch]);

  const cycleWorkspace = useCallback(() => {
    setWorkspaceIndex((i) => (i + 1) % WORKSPACES.length);
  }, []);

  const toggleNotificationRead = useCallback((id: string) => {
    setNotifications((cur) => cur.map((n) => (n.id === id ? { ...n, read: !n.read } : n)));
  }, []);

  const handleExport = useCallback(() => {
    setExportNoticeOpen(true);
    if (exportTimerRef.current) clearTimeout(exportTimerRef.current);
    exportTimerRef.current = setTimeout(() => setExportNoticeOpen(false), 5000);
  }, []);

  useEffect(() => {
    return () => {
      if (exportTimerRef.current) clearTimeout(exportTimerRef.current);
    };
  }, []);

  // Interaction: click an anomaly (chart marker or queue row) to pin it.
  const pinAnomaly = useCallback((id: string) => {
    setPinnedAnomalyId(id);
  }, []);

  // Advance a case's triage status one step: open → investigating → resolved.
  const advanceStatus = useCallback((id: string) => {
    setAnomalies((cur) =>
      cur.map((a) => {
        if (a.id !== id) return a;
        if (a.status === "open") return { ...a, status: "investigating" };
        if (a.status === "investigating") return { ...a, status: "resolved", resolvedInDays: a.resolvedInDays ?? 1 };
        return a;
      }),
    );
  }, []);

  const rangedDays = useMemo(() => PAYOUT_DAYS.slice(DAY_COUNT - rangeDays, DAY_COUNT), [rangeDays]);
  const rangedAnomalies = useMemo(
    () => anomalies.filter((a) => a.dayIndex >= DAY_COUNT - rangeDays).sort((a, b) => a.dayIndex - b.dayIndex),
    [anomalies, rangeDays],
  );

  const stats = useMemo(() => computeStats(anomalies), [anomalies]);
  const flaggedCount = stats.openCount + stats.investigatingCount;

  // The one resolved-object fan-out in the whole page: the Inspector, and only the Inspector.
  const pinnedAnomaly = useMemo(() => anomalies.find((a) => a.id === pinnedAnomalyId) ?? null, [anomalies, pinnedAnomalyId]);

  return (
    <div className="flex h-dvh bg-zinc-950 text-zinc-50">
      <Sidebar workspace={WORKSPACES[workspaceIndex]} onCycleWorkspace={cycleWorkspace} activeId="anomalies" flaggedCount={flaggedCount} />
      <MobileDrawer
        open={mobileNavOpen}
        onClose={closeMobileNav}
        workspace={WORKSPACES[workspaceIndex]}
        onCycleWorkspace={cycleWorkspace}
        activeId="anomalies"
        flaggedCount={flaggedCount}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onOpenMobileNav={() => setMobileNavOpen(true)}
          searchInputRef={searchInputRef}
          notifications={notifications}
          onToggleRead={toggleNotificationRead}
          onExport={handleExport}
          mobileNavTriggerRef={mobileNavTriggerRef}
        />

        <main className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
          {/* Hero band: one north-star figure with inline supporting stats woven into the same
              row — deliberately not a bordered 4-tile KPI grid. */}
          <section aria-labelledby="hero-heading" className="mb-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="min-w-0">
                <Eyebrow>This week · Finance ops triage</Eyebrow>
                <h1 id="hero-heading" className="mt-1.5 text-4xl font-semibold leading-tight tracking-tight text-zinc-50 sm:text-5xl">
                  <span className={NUM}>{formatCurrency(stats.thisWeekFlaggedCents, 0)}</span> flagged across {stats.thisWeekCount} anomalous payout{stats.thisWeekCount === 1 ? "" : "s"}
                </h1>
                <p className={cx("mt-2 max-w-xl text-sm font-normal leading-relaxed", TEXT_AUX)}>
                  Seller payouts this week whose actual total diverged from Floodmark&rsquo;s expected margin and fee calculation, and still need triage.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/10 pt-4 lg:border-t-0 lg:border-l lg:pl-6 lg:pt-0">
                <InlineStat Icon={AlertTriangle} label="Open" value={stats.openCount} accent />
                <InlineStat Icon={Search} label="Investigating" value={stats.investigatingCount} />
                <InlineStat Icon={Clock} label="Avg. resolution" value={`${stats.avgResolutionDays}d`} />
              </div>
            </div>
          </section>

          {/* One dominant visualization, full width, with a bounded companion queue — nothing
              trails after this block. */}
          <div className="flex flex-col gap-4 xl:flex-row xl:items-start">
            <Card className="min-w-0 flex-1">
              <CardHead
                title="Payout anomaly timeline"
                hint={`${rangedAnomalies.length} flagged in the last ${rangeDays} days · actual vs. expected daily payout totals`}
                action={
                  <Segmented
                    options={RANGE_SEGMENTS}
                    value={String(rangeDays)}
                    onChange={(id) => setRangeDays(Number(id) as RangeDays)}
                    ariaLabel="Chart time range"
                  />
                }
              />
              <div className="mt-4">
                <AnomalyChart days={rangedDays} anomalies={rangedAnomalies} rangeDays={rangeDays} pinnedAnomalyId={pinnedAnomalyId} onPinAnomaly={pinAnomaly} />
              </div>
            </Card>

            <div className="flex w-full max-w-[480px] shrink-0 flex-col gap-4 xl:w-[360px] xl:max-w-none">
              <Card>
                <AnomalyQueue anomalies={anomalies} pinnedAnomalyId={pinnedAnomalyId} onPinAnomaly={pinAnomaly} />
              </Card>
              <Card>
                <AnomalyInspector anomaly={pinnedAnomaly} onAdvanceStatus={advanceStatus} />
              </Card>
            </div>
          </div>
        </main>
      </div>

      {exportNoticeOpen && (
        <div role="status" aria-live="polite" className="fixed bottom-5 right-5 z-50 w-[calc(100vw-2.5rem)] max-w-sm animate-[rise_200ms_ease-out] motion-reduce:animate-none">
          <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-zinc-900 p-3.5 shadow-lg shadow-black/40">
            <p className="min-w-0 flex-1 text-sm font-normal leading-relaxed text-zinc-300">
              <span className="font-semibold text-zinc-50">Export queued.</span> A CSV of this week&rsquo;s flagged payouts will land in your downloads shortly.
            </p>
            <button
              type="button"
              onClick={() => setExportNoticeOpen(false)}
              aria-label="Dismiss export notice"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
