"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Clock3,
  Download,
  Timer,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { MobileDrawer, Sidebar } from "./components/Sidebar";
import { Topbar, type TopbarNotification } from "./components/Topbar";
import { PayoutChart } from "./components/PayoutChart";
import { BatchTable } from "./components/BatchTable";
import { BatchInspector } from "./components/BatchInspector";
import { CommandPalette } from "./components/CommandPalette";
import { Badge, Card, CardHead, InlineStat, Sparkline } from "./components/ui";
import {
  BATCHES,
  WORKSPACES,
  computeDayAggregates,
  computePriorWeekNetPayoutCents,
  computeSettlementHoursTrend,
  computeWeekSummary,
  formatMoneyCents,
  type Batch,
} from "./lib/data";
import { FOCUS, NUM, PAGE_BG, TEXT_AUX, TEXT_PRIMARY, cx } from "./lib/tokens";

const INITIAL_NOTIFICATIONS: TopbarNotification[] = [
  {
    id: "n1",
    title: "Salt & Thread (PB-10472) flagged as disputed",
    detail: "Seller contests a $61.00 refund line on the Dec 26 batch. Net payout of $1,087.16 is on hold.",
    timeLabel: "42m ago",
    read: false,
  },
  {
    id: "n2",
    title: "2 batches are waiting on ops review",
    detail: "Birchmark Goods and Second Skin Co. batches have been pending for over a day.",
    timeLabel: "3h ago",
    read: false,
  },
  {
    id: "n3",
    title: "Weekly reconciliation digest ready",
    detail: "6 batches settled this week at an average review time of 17.2 hours.",
    timeLabel: "Yesterday",
    read: true,
  },
];

export default function Page() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [workspaceIndex, setWorkspaceIndex] = useState(0);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [exportNotice, setExportNotice] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // The one selection axis that is lifted to page level: which batch is open in the inspector.
  // Everything else on the page (hero figures, the chart's own hover state, the table's own
  // sort/filter/search) is deliberately NOT touched by this — see BatchTable.tsx and
  // PayoutChart.tsx for their independently-scoped local state.
  const [selectedBatch, setSelectedBatch] = useState<Batch | null>(null);

  const mobileNavTriggerRef = useRef<HTMLButtonElement>(null);
  const paletteTriggerRef = useRef<HTMLButtonElement>(null);
  const rowTriggerRef = useRef<HTMLElement | null>(null);

  const dayAggregates = useMemo(() => computeDayAggregates(BATCHES), []);
  const weekSummary = useMemo(() => computeWeekSummary(BATCHES), []);
  const priorWeekNetCents = useMemo(() => computePriorWeekNetPayoutCents(BATCHES), []);
  const settlementTrend = useMemo(() => computeSettlementHoursTrend(BATCHES), []);
  const disputedCount = useMemo(() => BATCHES.filter((b) => b.status === "disputed").length, []);

  const deltaCents = weekSummary.netPayoutCents - priorWeekNetCents;
  const deltaPct = priorWeekNetCents !== 0 ? (deltaCents / priorWeekNetCents) * 100 : 0;
  const trendUp = deltaCents >= 0;

  const openInspector = useCallback((batch: Batch, trigger?: HTMLElement | null) => {
    rowTriggerRef.current = trigger ?? null;
    setSelectedBatch(batch);
  }, []);
  const closeInspector = useCallback(() => setSelectedBatch(null), []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function handleExport() {
    setExportNotice(true);
    window.setTimeout(() => setExportNotice(false), 4500);
  }

  function handleToggleRead(id: string) {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n)));
  }

  const flaggedCount = BATCHES.filter((b) => b.status !== "settled").length;

  return (
    <div className={cx("flex min-h-screen", PAGE_BG)}>
      <Sidebar workspace={WORKSPACES[workspaceIndex]} onCycleWorkspace={() => setWorkspaceIndex((i) => (i + 1) % WORKSPACES.length)} activeId="overview" disputedCount={disputedCount} />
      <MobileDrawer
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        workspace={WORKSPACES[workspaceIndex]}
        onCycleWorkspace={() => setWorkspaceIndex((i) => (i + 1) % WORKSPACES.length)}
        activeId="overview"
        disputedCount={disputedCount}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onOpenPalette={() => setPaletteOpen(true)}
          paletteTriggerRef={paletteTriggerRef}
          notifications={notifications}
          onToggleRead={handleToggleRead}
          onExport={handleExport}
          mobileNavTriggerRef={mobileNavTriggerRef}
        />

        <main className="flex-1">
          <div className="mx-auto w-full max-w-[1920px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className={cx("text-xl font-semibold tracking-tight", TEXT_PRIMARY)}>Payout reconciliation overview</h1>
                <p className={cx("mt-1 text-sm font-normal", TEXT_AUX)}>Weekly settlement health across every repick seller payout batch.</p>
              </div>
              <div
                role="status"
                aria-live="polite"
                className={cx(
                  "rounded-lg text-sm font-medium",
                  exportNotice ? "border border-indigo-200 bg-indigo-50 px-3 py-2 text-indigo-700" : "sr-only",
                )}
              >
                {exportNotice ? `Export prepared: ${flaggedCount} pending or disputed batches bundled for review.` : ""}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
              {/* HERO: one dominant number, inline secondary stats beside/below it — asymmetric scale. */}
              <Card className="min-w-0 lg:col-span-7">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h2 className={cx("text-[11px] font-medium uppercase tracking-[0.08em]", TEXT_AUX)}>This week&rsquo;s net payout</h2>
                  <Badge>Dec 25 – Dec 31</Badge>
                </div>
                <p className={cx("mt-2 text-5xl font-semibold leading-none tracking-tight sm:text-6xl", NUM, TEXT_PRIMARY)}>{formatMoneyCents(weekSummary.netPayoutCents)}</p>
                <p className={cx("mt-3 flex flex-wrap items-center gap-1.5 text-sm font-medium", trendUp ? "text-emerald-700" : "text-rose-700")}>
                  {trendUp ? <TrendingUp className="h-4 w-4 shrink-0" aria-hidden="true" /> : <TrendingDown className="h-4 w-4 shrink-0" aria-hidden="true" />}
                  <span className={NUM}>
                    {trendUp ? "+" : "\u2212"}
                    {Math.abs(deltaPct).toFixed(1)}%
                  </span>
                  <span className={cx("font-normal", TEXT_AUX)}>vs prior week ({formatMoneyCents(priorWeekNetCents)})</span>
                </p>

                <div className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5 border-t border-zinc-100 pt-5 sm:grid-cols-4">
                  <InlineStat Icon={CheckCircle2} label="Settled this week" value={weekSummary.settledCount} sub={<span className={cx("text-xs font-normal", TEXT_AUX)}>batches</span>} />
                  <InlineStat Icon={Clock3} label="Pending review" value={weekSummary.pendingCount} sub={<span className={cx("text-xs font-normal", TEXT_AUX)}>batches</span>} />
                  <InlineStat
                    Icon={AlertTriangle}
                    label="Disputed, held"
                    value={formatMoneyCents(weekSummary.disputedHeldCents)}
                    sub={<span className={cx("text-xs font-normal", TEXT_AUX)}>{weekSummary.disputedCount} batch</span>}
                  />
                  <InlineStat
                    Icon={Timer}
                    label="Avg settlement time"
                    value={`${weekSummary.avgSettlementHours.toFixed(1)}h`}
                    accent
                    sub={<Sparkline values={settlementTrend} label="14-day average settlement hours trend" />}
                  />
                </div>
              </Card>

              {/* SUPPORTING CHART: independently-scoped hover/focus state, never touched by table selection. */}
              <Card className="min-w-0 lg:col-span-5">
                <CardHead title="14-day settlement mix" hint="Net payout per day, split by reconciliation status." Icon={BarChart3} />
                <div className="mt-4">
                  <PayoutChart days={dayAggregates} />
                </div>
              </Card>

              {/* MAIN SURFACE: the reconciliation ledger. */}
              <Card className="min-w-0 lg:col-span-12">
                <CardHead
                  title="Payout batches"
                  hint="The primary reconciliation surface — sortable, filterable, and searchable independently of the summary above."
                  Icon={Wallet}
                  action={
                    <button type="button" onClick={handleExport} className={cx("inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 px-3 text-xs font-semibold text-zinc-700 hover:bg-zinc-50 sm:hidden", FOCUS)}>
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Export
                    </button>
                  }
                />
                <div className="mt-4">
                  <BatchTable batches={BATCHES} selectedId={selectedBatch?.id} onOpenBatch={(b) => openInspector(b, document.activeElement as HTMLElement | null)} />
                </div>
              </Card>
            </div>
          </div>
        </main>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        batches={BATCHES}
        onSelectBatch={(b) => openInspector(b, paletteTriggerRef.current)}
        triggerRef={paletteTriggerRef}
      />
      <BatchInspector batch={selectedBatch} onClose={closeInspector} triggerRef={rowTriggerRef} />
    </div>
  );
}
