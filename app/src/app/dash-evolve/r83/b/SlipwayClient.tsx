"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Clock } from "lucide-react";
import {
  CHANGES,
  IN_FLIGHT_STAGES,
  inEnv,
  riskTier,
  TIME_TO_VERIFY_TREND,
  type ChangeCard,
  type EnvFilter,
  type StageId,
} from "./data";
import { average, DISPLAY_STYLE, formatInt } from "./lib";
import { Card, CommandPalette, SegmentedControl, Sidebar, Sparkline, Topbar, type CommandAction } from "./components";
import Board from "./Board";
import InspectorPanel from "./InspectorPanel";
import ChangeTable from "./ChangeTable";

const ENV_OPTIONS: { value: EnvFilter; label: string }[] = [
  { value: "all", label: "All environments" },
  { value: "production", label: "Production" },
  { value: "staging", label: "Staging" },
];

export default function SlipwayClient() {
  const [activeNavId, setActiveNavId] = useState("board");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [envFilter, setEnvFilter] = useState<EnvFilter>("all");
  const [stageOverrides, setStageOverrides] = useState<Record<string, StageId>>({});
  // Scope ① of the required selection fan-out: the ONLY state that ever
  // reaches InspectorPanel. Set exclusively by pinning a card on the board.
  const [pinnedId, setPinnedId] = useState<string | null>("CH-4806");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const searchButtonRef = useRef<HTMLButtonElement | null>(null);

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

  const effectiveChanges = useMemo<ChangeCard[]>(
    () => CHANGES.map((c) => (stageOverrides[c.id] ? { ...c, stage: stageOverrides[c.id] } : c)),
    [stageOverrides],
  );

  const scopedChanges = useMemo(() => effectiveChanges.filter((c) => inEnv(c, envFilter)), [effectiveChanges, envFilter]);

  const inFlight = useMemo(() => scopedChanges.filter((c) => IN_FLIGHT_STAGES.includes(c.stage)), [scopedChanges]);
  const blockedCount = useMemo(() => inFlight.filter((c) => c.blocked).length, [inFlight]);
  const riskCounts = useMemo(() => {
    const counts = { low: 0, medium: 0, high: 0 };
    for (const c of inFlight) counts[riskTier(c.riskScore)]++;
    return counts;
  }, [inFlight]);
  const riskTotal = riskCounts.low + riskCounts.medium + riskCounts.high || 1;

  const trend = TIME_TO_VERIFY_TREND[envFilter];
  const avgTimeToVerify = average(trend);

  const pinnedCard = effectiveChanges.find((c) => c.id === pinnedId) ?? null;

  function handleMove(id: string, stage: StageId) {
    setStageOverrides((prev) => ({ ...prev, [id]: stage }));
  }

  function handleNavigate(id: string) {
    setActiveNavId(id);
    document.getElementById(`${id}-section`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const commandActions: CommandAction[] = [
    { id: "nav-board", label: "Go to Change board", onRun: () => handleNavigate("board") },
    { id: "nav-log", label: "Go to Change log", onRun: () => handleNavigate("log") },
    { id: "env-production", label: "Filter to Production only", onRun: () => setEnvFilter("production") },
    { id: "env-staging", label: "Filter to Staging only", onRun: () => setEnvFilter("staging") },
    { id: "env-all", label: "Clear environment filter", onRun: () => setEnvFilter("all") },
    { id: "pin-4806", label: "Pin CH-4806 (auth-gateway IAM update)", onRun: () => setPinnedId("CH-4806") },
    { id: "unpin", label: "Unpin the current change", onRun: () => setPinnedId(null) },
  ];

  return (
    <div className="min-h-dvh bg-zinc-950 lg:flex">
      <Sidebar activeNavId={activeNavId} onNavigate={handleNavigate} drawerOpen={drawerOpen} onCloseDrawer={() => setDrawerOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-rose-500 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-zinc-950"
        >
          Skip to main content
        </a>
        <Topbar onOpenDrawer={() => setDrawerOpen(true)} onOpenPalette={() => setPaletteOpen(true)} searchButtonRef={searchButtonRef} unreadCount={2} />

        <main id="main-content" className="mx-auto w-full min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-[1700px] min-w-0 flex-col gap-6">
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <h1 style={DISPLAY_STYLE} className="truncate text-xl font-bold text-zinc-50">
                  Slipway
                </h1>
                <p className="mt-0.5 text-sm font-normal text-zinc-400">Infrastructure change control for the Core Platform workspace.</p>
              </div>
              <SegmentedControl ariaLabel="Environment filter" options={ENV_OPTIONS} value={envFilter} onChange={setEnvFilter} />
            </div>

            {/* ── always-visible stat strip — never hover-gated ── */}
            <Card className="p-5 sm:p-6">
              <div className="flex min-w-0 flex-wrap items-end justify-between gap-6">
                <div className="flex min-w-0 flex-wrap items-end gap-6">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">In flight</p>
                    <p className="mt-1 text-4xl font-bold tabular-nums text-zinc-50">{formatInt(inFlight.length)}</p>
                  </div>
                  <div className="min-w-[6.5rem]">
                    <p className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                      <AlertTriangle className="h-3 w-3 text-red-400" aria-hidden="true" /> Blocked
                    </p>
                    <p className="mt-1 text-lg font-bold tabular-nums text-zinc-50">{blockedCount}</p>
                  </div>
                  <div className="min-w-[9rem]">
                    <p className="flex items-center gap-1 text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                      <Clock className="h-3 w-3 text-zinc-400" aria-hidden="true" /> Avg time-to-verify
                    </p>
                    <div className="mt-1 flex items-center gap-2">
                      <p className="text-lg font-bold tabular-nums text-zinc-50">{avgTimeToVerify}m</p>
                      <span className="text-rose-400">
                        <Sparkline values={trend} />
                      </span>
                    </div>
                    <p className="text-[11px] font-normal text-zinc-400">last 8 changes</p>
                  </div>
                </div>

                <div className="min-w-[14rem]">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">In-flight risk mix</p>
                  <div className="mt-1.5 flex h-2 w-full min-w-0 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
                    <span className="h-full bg-emerald-400" style={{ width: `${(riskCounts.low / riskTotal) * 100}%` }} />
                    <span className="h-full bg-amber-400" style={{ width: `${(riskCounts.medium / riskTotal) * 100}%` }} />
                    <span className="h-full bg-red-400" style={{ width: `${(riskCounts.high / riskTotal) * 100}%` }} />
                  </div>
                  <p className="mt-1.5 text-xs font-normal tabular-nums text-zinc-400">
                    {riskCounts.low} low · {riskCounts.medium} medium · {riskCounts.high} high
                  </p>
                </div>
              </div>
            </Card>

            <div className="grid min-w-0 grid-cols-1 gap-6 2xl:grid-cols-[1fr_320px]">
              <section id="board-section" aria-labelledby="board-heading" className="min-w-0">
                <div className="mb-3 flex min-w-0 items-center justify-between gap-3">
                  <h2 id="board-heading" className="text-sm font-bold text-zinc-50">
                    Change board
                  </h2>
                  <p className="text-xs font-normal text-zinc-400">{scopedChanges.length} changes shown · hover a lane header for its throughput</p>
                </div>
                <Board changes={scopedChanges} pinnedId={pinnedId} onPin={setPinnedId} onMove={handleMove} />
              </section>

              {/* ── inspector — scope ①: reflects only the pinned card ── */}
              <div className="min-w-0">
                <InspectorPanel card={pinnedCard} onUnpin={() => setPinnedId(null)} />
              </div>
            </div>

            <section id="log-section" aria-label="Change log" className="min-w-0">
              <ChangeTable changes={scopedChanges} />
            </section>
          </div>
        </main>
      </div>

      {paletteOpen ? <CommandPalette onClose={() => setPaletteOpen(false)} actions={commandActions} /> : null}
    </div>
  );
}
