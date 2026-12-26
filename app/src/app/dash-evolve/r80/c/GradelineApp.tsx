"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { PackageCheck, RotateCcw, ShieldAlert, ShieldX, Timer } from "lucide-react";
import {
  AVG_TIME_TO_LIST_CHANGE_HRS,
  AVG_TIME_TO_LIST_HRS,
  BATCH_SEED_NUMBER,
  DISPUTE_RATE_CHANGE_PP,
  DISPUTE_RATE_PCT,
  HUB_LABEL,
  INTAKE_CHANGE_PCT,
  INTAKE_TODAY,
  REJECTED_SCAN_RATE_CHANGE_PP,
  REJECTED_SCAN_RATE_PCT,
  RETURNS_CHANGE_PCT,
  RETURNS_PROCESSED_TODAY,
  type Category,
  type HubId,
  type Period,
} from "./data";
import { formatDecimal1, formatInt, formatSignedHrs, formatSignedPct, formatSignedPp } from "./format";
import { AuthQueueCard } from "./AuthQueueCard";
import { CommandPalette } from "./CommandPalette";
import { GradingBacklogCard } from "./GradingBacklogCard";
import { HeroThroughputCard } from "./HeroThroughputCard";
import { HubGaugeCard } from "./HubGaugeCard";
import { ListingRateCard } from "./ListingRateCard";
import { ReturnsHealthCard } from "./ReturnsHealthCard";
import { Sidebar } from "./Sidebar";
import { StatTile } from "./StatTile";
import { TechLoadCard } from "./TechLoadCard";
import { Topbar } from "./Topbar";
import { SegmentedControl } from "./ui";

const HUB_OPTIONS: { value: HubId; label: string }[] = (["all", "dallas", "reno", "columbus"] as HubId[]).map((h) => ({
  value: h,
  label: HUB_LABEL[h],
}));

export function GradelineApp() {
  // Axis A — hub selection. Feeds exactly two widgets: HeroThroughputCard and
  // GradingBacklogCard. It never touches the auth queue, tech load, or the stat row.
  const [hub, setHub] = useState<HubId>("all");
  // Scoped to HeroThroughputCard only (the period/view toggle interaction).
  const [period, setPeriod] = useState<Period>("today");
  // Axis B — independent of Axis A. Set only by AuthQueueCard row hover/focus, read
  // only by TechLoadCard. Ephemeral: never persisted, never read by the hub/period state.
  const [hoveredTechId, setHoveredTechId] = useState<string | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [queuedCount, setQueuedCount] = useState(0);
  const [lastQueuedLabel, setLastQueuedLabel] = useState<string | null>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const queueBatch = useCallback((category: Category) => {
    setQueuedCount((n) => {
      const next = n + 1;
      setLastQueuedLabel(`Batch #${BATCH_SEED_NUMBER + next} queued for intake — ${category}`);
      return next;
    });
  }, []);

  const jumpTo = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }, []);

  const runPaletteAction = useCallback(
    (actionId: string) => {
      switch (actionId) {
        case "hub-all":
          setHub("all");
          break;
        case "hub-dallas":
          setHub("dallas");
          break;
        case "hub-reno":
          setHub("reno");
          break;
        case "hub-columbus":
          setHub("columbus");
          break;
        case "period-today":
          setPeriod("today");
          break;
        case "period-7d":
          setPeriod("7d");
          break;
        case "period-30d":
          setPeriod("30d");
          break;
        case "jump-hero":
          jumpTo("hero-throughput");
          break;
        case "jump-auth":
          jumpTo("auth-queue");
          break;
        case "jump-backlog":
          jumpTo("grading-backlog");
          break;
        case "jump-returns":
          jumpTo("returns-health");
          break;
        case "new-batch":
          queueBatch("Sneakers");
          break;
        default:
          break;
      }
    },
    [jumpTo, queueBatch]
  );

  const intakeTrendLabel = useMemo(() => `${formatSignedPct(INTAKE_CHANGE_PCT)} vs yesterday`, []);
  const disputeTrendLabel = useMemo(() => `${formatSignedPp(DISPUTE_RATE_CHANGE_PP)} vs last week`, []);
  const avgTimeTrendLabel = useMemo(() => `${formatSignedHrs(AVG_TIME_TO_LIST_CHANGE_HRS)} vs last week`, []);
  const returnsTrendLabel = useMemo(() => `${formatSignedPct(RETURNS_CHANGE_PCT)} vs yesterday`, []);
  const rejectedTrendLabel = useMemo(() => `${formatSignedPp(REJECTED_SCAN_RATE_CHANGE_PP)} vs last week`, []);

  return (
    <div className="min-h-screen bg-zinc-950">
      <Sidebar drawerOpen={drawerOpen} onCloseDrawer={() => setDrawerOpen(false)} />

      <div className="flex min-h-screen flex-col lg:pl-60">
        <Topbar
          onOpenPalette={() => setPaletteOpen(true)}
          onToggleDrawer={() => setDrawerOpen(true)}
          queuedCount={queuedCount}
          lastQueuedLabel={lastQueuedLabel}
          onQueueBatch={queueBatch}
        />

        <main className="flex-1 px-4 py-5 sm:px-6 sm:py-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h1
                className="text-[20px] leading-tight font-semibold tracking-tight text-zinc-50"
                style={{ fontFamily: "var(--font-display-mono)" }}
              >
                Hub operations overview
              </h1>
              <p className="mt-0.5 text-[13px] text-zinc-400">
                Intake, authentication, grading, photography and listing — across every repick processing hub.
              </p>
            </div>
            <SegmentedControl options={HUB_OPTIONS} value={hub} onChange={setHub} ariaLabel="Filter by hub" />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:grid-flow-row-dense lg:auto-rows-[172px]">
            <HeroThroughputCard hub={hub} period={period} onPeriodChange={setPeriod} />
            <AuthQueueCard hoveredTechId={hoveredTechId} onHoverTech={setHoveredTechId} />
            <GradingBacklogCard hub={hub} />
            <ListingRateCard />
            <TechLoadCard hoveredTechId={hoveredTechId} />
            <StatTile
              icon={PackageCheck}
              label="Intake today"
              value={formatInt(INTAKE_TODAY)}
              caption="Units received across all hubs"
              trendDirection={INTAKE_CHANGE_PCT >= 0 ? "up" : "down"}
              trendLabel={intakeTrendLabel}
              trendGood={INTAKE_CHANGE_PCT >= 0}
              spanClass="lg:col-span-2 lg:row-span-1"
            />
            <StatTile
              icon={ShieldAlert}
              label="Dispute rate"
              value={`${formatDecimal1(DISPUTE_RATE_PCT)}%`}
              caption="Share of listed items disputed"
              trendDirection={DISPUTE_RATE_CHANGE_PP <= 0 ? "down" : "up"}
              trendLabel={disputeTrendLabel}
              trendGood={DISPUTE_RATE_CHANGE_PP <= 0}
              spanClass="lg:col-span-2 lg:row-span-1"
            />
            <StatTile
              icon={Timer}
              label="Avg time-to-list"
              value={`${formatDecimal1(AVG_TIME_TO_LIST_HRS)}h`}
              caption="Intake to live listing"
              trendDirection={AVG_TIME_TO_LIST_CHANGE_HRS <= 0 ? "down" : "up"}
              trendLabel={avgTimeTrendLabel}
              trendGood={AVG_TIME_TO_LIST_CHANGE_HRS <= 0}
              spanClass="lg:col-span-3 lg:row-span-1"
            />
            <StatTile
              icon={RotateCcw}
              label="Returns processed"
              value={formatInt(RETURNS_PROCESSED_TODAY)}
              caption="Resolved across all hubs today"
              trendDirection={RETURNS_CHANGE_PCT >= 0 ? "up" : "down"}
              trendLabel={returnsTrendLabel}
              trendGood={RETURNS_CHANGE_PCT < 0}
              spanClass="lg:col-span-2 lg:row-span-1"
            />
            <StatTile
              icon={ShieldX}
              label="Rejected scans"
              value={`${formatDecimal1(REJECTED_SCAN_RATE_PCT)}%`}
              caption="Share of authentication scans rejected"
              trendDirection={REJECTED_SCAN_RATE_CHANGE_PP <= 0 ? "down" : "up"}
              trendLabel={rejectedTrendLabel}
              trendGood={REJECTED_SCAN_RATE_CHANGE_PP <= 0}
              spanClass="lg:col-span-2 lg:row-span-1"
            />
            <HubGaugeCard />
            <ReturnsHealthCard />
          </div>
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} onRun={runPaletteAction} />
    </div>
  );
}
