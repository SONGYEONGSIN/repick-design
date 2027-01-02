"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Activity, Gauge, ShieldCheck, ShieldAlert } from "lucide-react";
import Sidebar, { type NavId } from "./Sidebar";
import Topbar from "./Topbar";
import CommandPalette from "./CommandPalette";
import WorldMap from "./WorldMap";
import RankedList from "./RankedList";
import PopTable from "./PopTable";
import { PERIODS, REGIONS, formatCompact, type Period, type Status } from "./data";
import { CARD, FOCUS_RING } from "./ui";

type StatusFilter = "all" | Status;
type SortKey = "requests" | "p95" | "uptime";

function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduceMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

export default function GridlineClient() {
  const [period, setPeriod] = useState<Period>("24h");
  const [activeNav, setActiveNav] = useState<NavId>("overview");
  const [navOpen, setNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [workspace, setWorkspace] = useState("Production");
  const [activeRegionId, setActiveRegionId] = useState<string | null>(null);
  const [hoveredRegionId, setHoveredRegionId] = useState<string | null>(null);
  const [pinned, setPinned] = useState<Set<string>>(new Set(["usw2"]));
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortKey, setSortKey] = useState<SortKey>("requests");
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if (e.key === "Escape") {
        setPaletteOpen(false);
        setNavOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleNavigate = useCallback((id: NavId) => {
    setActiveNav(id);
    setNavOpen(false);
    if (id === "overview") {
      setStatusFilter("all");
      setActiveRegionId(null);
      scrollToId("top");
    } else if (id === "regions") {
      scrollToId("regions-section");
    } else if (id === "incidents") {
      setStatusFilter("incident");
      scrollToId("regions-section");
    } else if (id === "pops") {
      scrollToId("pops-section");
    }
  }, []);

  const handleTogglePin = useCallback((id: string) => {
    setPinned((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const summary = useMemo(() => {
    let totalRequests = 0;
    let p95Weighted = 0;
    let uptimeWeighted = 0;
    let incidentCount = 0;
    let trendWeighted = 0;
    for (const r of REGIONS) {
      const m = r.metrics[period];
      totalRequests += m.requests;
      p95Weighted += m.p95 * m.requests;
      uptimeWeighted += m.uptime * m.requests;
      trendWeighted += m.trendPct * m.requests;
      if (m.status === "incident") incidentCount += 1;
    }
    return {
      totalRequests,
      avgP95: p95Weighted / totalRequests,
      avgUptime: uptimeWeighted / totalRequests,
      avgTrend: trendWeighted / totalRequests,
      incidentCount,
    };
  }, [period]);

  return (
    <div id="top" className="flex min-h-screen bg-zinc-50">
      <Sidebar
        active={activeNav}
        onNavigate={handleNavigate}
        workspace={workspace}
        onWorkspaceChange={(w) => {
          setWorkspace(w);
          showToast(`Switched to ${w} workspace (demo).`);
        }}
        onAvatarAction={showToast}
        mobileOpen={navOpen}
        onMobileClose={() => setNavOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onOpenNav={() => setNavOpen(true)}
          onOpenPalette={() => setPaletteOpen(true)}
          onPrimaryAction={() => showToast("Invite link copied to clipboard (demo).")}
          onNotificationSelect={(regionId) => {
            if (regionId) {
              setActiveRegionId(regionId);
              setActiveNav("regions");
              scrollToId("regions-section");
            }
          }}
          onAvatarAction={showToast}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-xl font-semibold text-zinc-900 sm:text-2xl" style={{ fontFamily: "var(--font-display-mono)" }}>
                Network overview
              </h1>
              <p className="mt-1 text-sm text-zinc-500">Edge PoP performance across 10 regions, {workspace.toLowerCase()} workspace.</p>
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-zinc-200 bg-white p-1" role="group" aria-label="Time period">
              {PERIODS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPeriod(p.id)}
                  aria-pressed={period === p.id}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors motion-reduce:transition-none ${FOCUS_RING} ${
                    period === p.id ? "bg-zinc-900 text-white" : "text-zinc-600 hover:bg-zinc-100"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-12 gap-4">
            <StatCard
              icon={Activity}
              label="Total requests"
              value={formatCompact(summary.totalRequests)}
              sub={`${summary.avgTrend >= 0 ? "+" : ""}${summary.avgTrend.toFixed(1)}% vs prior ${period}`}
              tone={summary.avgTrend >= 0 ? "positive" : "negative"}
            />
            <StatCard icon={Gauge} label="Avg p95 latency" value={`${summary.avgP95.toFixed(1)}ms`} sub="Weighted by request volume" tone="neutral" />
            <StatCard icon={ShieldCheck} label="Global uptime" value={`${summary.avgUptime.toFixed(3)}%`} sub="Weighted by request volume" tone="neutral" />
            <StatCard
              icon={ShieldAlert}
              label="Active incidents"
              value={String(summary.incidentCount)}
              sub={summary.incidentCount > 0 ? "Needs attention" : "All clear"}
              tone={summary.incidentCount > 0 ? "negative" : "positive"}
            />
          </div>

          <div id="regions-section" className="mt-6 grid grid-cols-12 gap-4 scroll-mt-20">
            <div className={`col-span-12 min-w-0 lg:col-span-7 ${CARD}`}>
              <WorldMap
                period={period}
                activeRegionId={activeRegionId}
                hoveredRegionId={hoveredRegionId}
                onSelect={(id) => {
                  setActiveRegionId((prev) => (prev === id ? null : id));
                }}
                onHover={setHoveredRegionId}
              />
            </div>
            <div className={`col-span-12 min-w-0 lg:col-span-5 ${CARD}`}>
              <RankedList
                period={period}
                activeRegionId={activeRegionId}
                onSelect={(id) => setActiveRegionId((prev) => (prev === id ? null : id))}
                onClearActive={() => setActiveRegionId(null)}
                pinned={pinned}
                onTogglePin={handleTogglePin}
                statusFilter={statusFilter}
                onStatusFilterChange={setStatusFilter}
                sortKey={sortKey}
                onSortKeyChange={setSortKey}
              />
            </div>
          </div>

          <div id="pops-section" className="mt-6 scroll-mt-20">
            <PopTable />
          </div>
        </main>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSelectRegion={(id) => {
          setActiveRegionId(id);
          setActiveNav("regions");
          scrollToId("regions-section");
        }}
        onSelectNav={handleNavigate}
      />

      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4 sm:justify-end sm:pr-6"
      >
        {toast ? (
          <div className="pointer-events-auto rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white shadow-lg motion-safe:animate-[rise_0.18s_ease-out] motion-reduce:animate-none">
            {toast}
          </div>
        ) : null}
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  tone,
}: {
  icon: typeof Activity;
  label: string;
  value: string;
  sub: string;
  tone: "positive" | "negative" | "neutral";
}) {
  const toneClass = tone === "positive" ? "text-lime-700" : tone === "negative" ? "text-red-700" : "text-zinc-500";
  return (
    <div className={`col-span-12 min-w-0 sm:col-span-6 lg:col-span-3 ${CARD} p-4`}>
      <div className="flex items-center gap-2 text-zinc-500">
        <Icon className="h-4 w-4" aria-hidden="true" />
        <span className="text-[11px] font-medium uppercase tracking-wider">{label}</span>
      </div>
      <p className="mt-2 text-2xl font-semibold tabular-nums text-zinc-900" style={{ fontFamily: "var(--font-display-mono)" }}>
        {value}
      </p>
      <p className={`mt-1 text-xs font-medium ${toneClass}`}>{sub}</p>
    </div>
  );
}
