"use client";

import { useMemo, useRef, useState } from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { Sidebar, type NavKey } from "./sidebar";
import { Topbar } from "./topbar";
import { CommandPalette } from "./command-palette";
import { Funnel } from "./funnel";
import { BreakdownPanel } from "./breakdown-panel";
import { CohortTable } from "./cohort-table";
import { Sparkline } from "./sparkline";
import { FOCUS_RING_CARD } from "./ui";
import {
  PERIOD_OPTIONS,
  isBelowTarget,
  cohortConversionPct,
  getWindow,
  aggregate,
  stageTotalsArray,
  weightedAvgDaysToPaid,
  conversionTrendPts,
  formatCount,
  formatPct,
  formatSignedPts,
  type PeriodWeeks,
  type StageKey,
} from "./data";

export function Dashboard() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [activeNav, setActiveNav] = useState<NavKey>("overview");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [period, setPeriod] = useState<PeriodWeeks>(12);
  const [focusedStage, setFocusedStage] = useState<StageKey>("activated");
  const [pinnedWeek, setPinnedWeek] = useState<string | null>(null);

  const funnelRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);

  const cohortWindow = useMemo(() => getWindow(period), [period]);
  const totalsObj = useMemo(() => aggregate(cohortWindow), [cohortWindow]);
  const totals = useMemo(() => stageTotalsArray(totalsObj), [totalsObj]);
  const avgDaysToPaid = useMemo(() => weightedAvgDaysToPaid(cohortWindow), [cohortWindow]);
  const trendPts = useMemo(() => conversionTrendPts(cohortWindow), [cohortWindow]);
  const overallConversionPct = totalsObj.signedUp === 0 ? 0 : (totalsObj.paid / totalsObj.signedUp) * 100;
  const belowTargetWeeks = useMemo(() => cohortWindow.filter(isBelowTarget).length, [cohortWindow]);
  const weeklyConversionPcts = useMemo(() => cohortWindow.map(cohortConversionPct), [cohortWindow]);

  function handleJumpTo(target: "funnel" | "table") {
    setActiveNav("overview");
    const ref = target === "funnel" ? funnelRef : tableRef;
    ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="flex min-h-screen bg-zinc-950 text-zinc-100">
      <Sidebar
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
        activeNav={activeNav}
        onNavigate={(key) => {
          setActiveNav(key);
          setMobileNavOpen(false);
        }}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenMobileNav={() => setMobileNavOpen(true)} onOpenPalette={() => setPaletteOpen(true)} alertCount={belowTargetWeeks} />

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {activeNav !== "overview" ? (
            <StubSection nav={activeNav} onBack={() => setActiveNav("overview")} />
          ) : (
            <>
              <h1 className="sr-only">Pathlight growth overview</h1>

              {/* Hero */}
              <section aria-label="Headline conversion metrics" className="mb-6 rounded-xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-sm font-medium text-zinc-400">Signup → paid conversion</p>
                    <div className="mt-1 flex flex-wrap items-baseline gap-3">
                      <span
                        className="text-5xl font-bold tabular-nums text-zinc-50 sm:text-6xl"
                        style={{ fontFamily: "var(--font-display-grotesk)" }}
                      >
                        {formatPct(overallConversionPct, 2)}
                      </span>
                      <TrendBadge pts={trendPts} />
                      <span className="text-amber-400">
                        <Sparkline values={weeklyConversionPcts} />
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-zinc-400">
                      Across the trailing {period} weeks, vs the first half of this same window — sparkline shows weekly
                      conversion rate
                    </p>
                  </div>

                  <div role="group" aria-label="Select reporting period" className="inline-flex h-11 shrink-0 rounded-md border border-zinc-800 bg-zinc-950 p-1">
                    {PERIOD_OPTIONS.map((weeks) => (
                      <button
                        key={weeks}
                        type="button"
                        aria-pressed={period === weeks}
                        onClick={() => setPeriod(weeks)}
                        className={`h-9 rounded-[5px] px-3.5 text-sm font-medium ${FOCUS_RING_CARD} ${
                          period === weeks ? "bg-amber-400 text-zinc-950" : "text-zinc-400 hover:text-zinc-100"
                        }`}
                      >
                        {weeks}w
                      </button>
                    ))}
                  </div>
                </div>

                <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-zinc-800 pt-5 sm:grid-cols-4">
                  <StatTile label="Total signups" value={formatCount(totalsObj.signedUp)} />
                  <StatTile label="Activated users" value={formatCount(totalsObj.activated)} />
                  <StatTile label="Paid upgrades" value={formatCount(totalsObj.paid)} />
                  <StatTile label="Avg. days to paid" value={`${avgDaysToPaid.toFixed(1)}d`} />
                </dl>
              </section>

              {/* Dominant visualization + breakdown */}
              <div className="grid grid-cols-12 gap-4 sm:gap-6">
                <div ref={funnelRef} className="col-span-12 min-w-0 lg:col-span-8">
                  <Funnel totals={totals} focusedStage={focusedStage} onFocusStage={setFocusedStage} />
                </div>
                <div className="col-span-12 min-w-0 lg:col-span-4">
                  <BreakdownPanel totals={totals} focusedStage={focusedStage} />
                </div>
              </div>

              {/* Drill-down table */}
              <div ref={tableRef} className="mt-4 min-w-0 sm:mt-6">
                <CohortTable
                  cohorts={cohortWindow}
                  periodAvgConversionPct={overallConversionPct}
                  pinnedWeek={pinnedWeek}
                  onPinWeek={setPinnedWeek}
                />
              </div>
            </>
          )}
        </main>
      </div>

      {paletteOpen && (
        <CommandPalette
          onClose={() => setPaletteOpen(false)}
          onSetPeriod={(weeks) => {
            setActiveNav("overview");
            setPeriod(weeks);
          }}
          onFocusStage={(stage) => {
            setActiveNav("overview");
            setFocusedStage(stage);
          }}
          onJumpTo={handleJumpTo}
        />
      )}
    </div>
  );
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="truncate text-xs font-medium text-zinc-400">{label}</dt>
      <dd className="mt-0.5 truncate text-xl font-bold tabular-nums text-zinc-100">{value}</dd>
    </div>
  );
}

function TrendBadge({ pts }: { pts: number }) {
  const rounded = Math.round(pts * 10) / 10;
  if (Math.abs(rounded) < 0.05) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-zinc-800 px-2.5 py-1 text-xs font-medium text-zinc-400">
        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
        Flat
      </span>
    );
  }
  const positive = rounded > 0;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
        positive ? "bg-emerald-400/10 text-emerald-300" : "bg-rose-400/10 text-rose-300"
      }`}
    >
      {positive ? <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" /> : <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />}
      {formatSignedPts(rounded, 1)}
    </span>
  );
}

const NAV_COPY: Record<Exclude<NavKey, "overview">, { title: string; body: string }> = {
  funnels: {
    title: "Funnels",
    body: "Saved funnel definitions beyond the default signup-to-paid view would live here — step order, stage events and owners.",
  },
  cohorts: {
    title: "Cohorts",
    body: "Saved cohort segments (by plan, region or signup source) would live here, each reusing the same weekly cohort data.",
  },
  audiences: {
    title: "Audiences",
    body: "Exportable audience lists built from funnel stages — e.g. everyone who activated but hasn't upgraded — would live here.",
  },
  settings: {
    title: "Settings",
    body: "Workspace, billing and integration settings for this Pathlight workspace would live here.",
  },
};

function StubSection({ nav, onBack }: { nav: Exclude<NavKey, "overview">; onBack: () => void }) {
  const copy = NAV_COPY[nav];
  return (
    <div>
      <h1 className="text-xl font-bold text-zinc-50">{copy.title}</h1>
      <div className="mt-4 max-w-xl rounded-xl border border-dashed border-zinc-800 bg-zinc-900/60 p-6">
        <p className="text-sm text-zinc-400">{copy.body}</p>
        <button
          type="button"
          onClick={onBack}
          className={`mt-4 inline-flex h-11 items-center rounded-md border border-zinc-700 px-4 text-sm font-medium text-zinc-200 hover:bg-zinc-800 ${FOCUS_RING_CARD}`}
        >
          Back to overview
        </button>
      </div>
    </div>
  );
}
