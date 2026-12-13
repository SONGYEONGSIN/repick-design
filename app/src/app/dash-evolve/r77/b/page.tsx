"use client";

/**
 * Perimeter — cloud security posture console.
 *
 * Selection fan-out trace (read before touching state below):
 *
 * 1. `window` (24h / 7d / 30d) is read by BOTH the risk-summary stat row AND
 *    the findings table's row pool — a deliberate single shared axis (the
 *    two surfaces describe the same observation window, so they are
 *    *supposed* to move together).
 * 2. `inspectedAssetId` (graph node click) is read ONLY by the inspector
 *    panel. It does NOT touch the findings table or the stat row — pinning
 *    a different asset never re-filters what's in the findings list.
 * 3. `statusFilter`/`sortKey` on the findings table are local to that table
 *    and do not touch the graph or the inspector.
 * 4. The graph's own hover/focus caption (see Graph.tsx) is local,
 *    component-scoped state — it is never lifted here and never persisted.
 *
 * Deliberately NOT connected: clicking a finding row does not move the
 * graph's pin, and pinning a graph node does not filter the findings table
 * to that asset. Each surface owns exactly one axis.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, ShieldAlert } from "lucide-react";
import {
  ASSETS,
  FINDINGS,
  SEVERITY_LABEL,
  WINDOW_LABEL,
  findingsInWindow,
  type Finding,
  type Severity,
  type Window as TimeWindow,
} from "./data";
import { DISPLAY_STYLE, FOCUS_RING, formatInt } from "./lib";
import {
  Badge,
  Card,
  CommandPalette,
  SegmentedControl,
  Sidebar,
  Topbar,
  type CommandAction,
} from "./components";
import { Graph } from "./Graph";

type SortKey = "severity" | "status";
type SortDir = "asc" | "desc";
type StatusFilter = "all" | Finding["status"];

const WINDOW_OPTIONS: { value: TimeWindow; label: string }[] = [
  { value: "24h", label: WINDOW_LABEL["24h"] },
  { value: "7d", label: WINDOW_LABEL["7d"] },
  { value: "30d", label: WINDOW_LABEL["30d"] },
];

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "acknowledged", label: "Acknowledged" },
  { value: "resolved", label: "Resolved" },
];

const SEVERITY_ORDER: Severity[] = ["critical", "high", "medium", "low", "none"];
const SEVERITY_BADGE_TONE: Record<Severity, "critical" | "high" | "medium" | "low" | "none"> = {
  critical: "critical",
  high: "high",
  medium: "medium",
  low: "low",
  none: "none",
};
const STATUS_LABEL: Record<Finding["status"], string> = {
  open: "Open",
  acknowledged: "Acknowledged",
  resolved: "Resolved",
};

export default function Page() {
  const [activeNavId, setActiveNavId] = useState("graph");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [window_, setWindow] = useState<TimeWindow>("7d");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [sortKey, setSortKey] = useState<SortKey>("severity");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const [inspectedAssetId, setInspectedAssetId] = useState<string | null>("api-gw-public");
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

  const windowFindings = useMemo(() => findingsInWindow(window_), [window_]);

  const riskSummary = useMemo(() => {
    const open = windowFindings.filter((f) => f.status !== "resolved");
    const bySeverity: Record<Severity, number> = { critical: 0, high: 0, medium: 0, low: 0, none: 0 };
    for (const f of open) bySeverity[f.severity]++;
    const exposedCritical = ASSETS.filter((a) => a.exposed && a.severity === "critical").length;
    return { openCount: open.length, bySeverity, exposedCritical };
  }, [windowFindings]);

  const visibleFindings = useMemo(() => {
    const filtered = statusFilter === "all" ? windowFindings : windowFindings.filter((f) => f.status === statusFilter);
    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortKey === "severity") cmp = SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity);
      else cmp = STATUS_LABEL[a.status].localeCompare(STATUS_LABEL[b.status]);
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [windowFindings, statusFilter, sortKey, sortDir]);

  const inspectedAsset = ASSETS.find((a) => a.id === inspectedAssetId) ?? null;
  const inspectedFindings = inspectedAssetId ? FINDINGS.filter((f) => f.assetId === inspectedAssetId) : [];

  function toggleSort(key: SortKey) {
    if (sortKey === key) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  const commandActions: CommandAction[] = [
    { id: "nav-overview", label: "Go to Overview", onRun: () => setActiveNavId("overview") },
    { id: "nav-graph", label: "Go to Asset graph", onRun: () => setActiveNavId("graph") },
    { id: "nav-findings", label: "Go to Findings", onRun: () => setActiveNavId("findings") },
    { id: "window-24h", label: "Set window to last 24h", onRun: () => setWindow("24h") },
    { id: "window-30d", label: "Set window to last 30d", onRun: () => setWindow("30d") },
    { id: "filter-open", label: "Filter findings: open only", onRun: () => setStatusFilter("open") },
  ];

  return (
    <div className="min-h-dvh bg-zinc-950 lg:flex">
      <Sidebar activeNavId={activeNavId} onNavigate={setActiveNavId} drawerOpen={drawerOpen} onCloseDrawer={() => setDrawerOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-blue-500 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-zinc-950"
        >
          Skip to main content
        </a>
        <Topbar onOpenDrawer={() => setDrawerOpen(true)} onOpenPalette={() => setPaletteOpen(true)} searchButtonRef={searchButtonRef} unreadCount={2} />

        <main id="main-content" className="mx-auto w-full min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-[1700px] min-w-0 flex-col gap-6">
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <h1 style={DISPLAY_STYLE} className="truncate text-xl font-bold text-zinc-50">
                  Asset exposure graph
                </h1>
                <p className="mt-0.5 text-sm font-normal text-zinc-400">Dependency map from internet-facing edge to internal stores.</p>
              </div>
              <SegmentedControl ariaLabel="Observation window" options={WINDOW_OPTIONS} value={window_} onChange={setWindow} />
            </div>

            {/* ── risk summary — always-visible, never hover-gated ── */}
            <Card className="p-5 sm:p-6">
              <div className="flex min-w-0 flex-wrap items-end justify-between gap-6">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                    Open findings, {WINDOW_LABEL[window_].toLowerCase()}
                  </p>
                  <p className="mt-1 text-4xl font-bold tabular-nums text-zinc-50">{formatInt(riskSummary.openCount)}</p>
                  <p className="mt-1 text-sm font-normal text-zinc-400">
                    <span className="font-medium tabular-nums text-rose-300">{riskSummary.exposedCritical}</span> internet-exposed asset(s) at critical severity
                  </p>
                </div>
                <div className="flex min-w-0 flex-wrap gap-4">
                  {(["critical", "high", "medium"] as Severity[]).map((sev) => (
                    <div key={sev} className="min-w-[6.5rem]">
                      <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">{SEVERITY_LABEL[sev]}</p>
                      <p className="mt-0.5 text-lg font-bold tabular-nums text-zinc-50">{riskSummary.bySeverity[sev]}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            <div className="grid min-w-0 grid-cols-1 gap-6 2xl:grid-cols-[1fr_320px]">
              {/* ── dominant visualization ── */}
              <Card className="min-w-0 p-5 sm:p-6">
                <div className="mb-4 flex min-w-0 items-center justify-between gap-3">
                  <h2 className="text-sm font-bold text-zinc-50">Dependency graph</h2>
                  <p className="text-xs font-normal text-zinc-400">{ASSETS.length} assets · severity shown by color and shape</p>
                </div>
                <Graph inspectedId={inspectedAssetId} onInspect={setInspectedAssetId} />
                <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-zinc-400" aria-label="Severity legend">
                  <li className="flex items-center gap-1.5">
                    <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rotate-45 bg-rose-400" /> Critical (diamond)
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span aria-hidden="true" className="inline-block h-0 w-0 border-x-[5px] border-b-[9px] border-x-transparent border-b-orange-400" /> High (triangle)
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span aria-hidden="true" className="inline-block h-2.5 w-2.5 bg-amber-400" /> Medium (square)
                  </li>
                  <li className="flex items-center gap-1.5">
                    <span aria-hidden="true" className="inline-block h-2.5 w-2.5 rounded-full bg-blue-400" /> Low (circle)
                  </li>
                </ul>
              </Card>

              {/* ── inspector — narrowly scoped to graph-pin only ── */}
              <Card className="min-w-0 p-5 sm:p-6">
                <h2 className="text-sm font-bold text-zinc-50">Inspector</h2>
                {inspectedAsset ? (
                  <div className="mt-3 flex min-w-0 flex-col gap-4">
                    <div>
                      <p className="truncate text-sm font-medium text-zinc-100">{inspectedAsset.name}</p>
                      <p className="truncate text-xs font-normal text-zinc-400">{inspectedAsset.kind}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={SEVERITY_BADGE_TONE[inspectedAsset.severity]}>{SEVERITY_LABEL[inspectedAsset.severity]}</Badge>
                      {inspectedAsset.exposed ? <Badge tone="none">Internet-exposed</Badge> : null}
                    </div>
                    <div>
                      <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">Findings on this asset</p>
                      {inspectedFindings.length === 0 ? (
                        <p className="mt-1 text-sm font-normal text-zinc-400">None recorded.</p>
                      ) : (
                        <ul className="mt-1.5 flex flex-col gap-1.5">
                          {inspectedFindings.map((f) => (
                            <li key={f.id} className="flex min-w-0 items-center justify-between gap-2 text-xs">
                              <span className="min-w-0 truncate text-zinc-300">{f.cve}</span>
                              <Badge tone={SEVERITY_BADGE_TONE[f.severity]}>{SEVERITY_LABEL[f.severity]}</Badge>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 text-sm font-normal text-zinc-400">Click a node in the graph to inspect it.</p>
                )}
              </Card>
            </div>

            {/* ── findings table — independent filter/sort, not wired to the graph ── */}
            <Card className="flex min-w-0 flex-col overflow-hidden">
              <div className="flex min-w-0 flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
                <h2 className="flex items-center gap-2 text-sm font-bold text-zinc-50">
                  <ShieldAlert className="h-4 w-4 text-rose-400" aria-hidden="true" /> Findings
                </h2>
                <SegmentedControl ariaLabel="Status filter" options={STATUS_OPTIONS} value={statusFilter} onChange={setStatusFilter} />
              </div>
              {/* mobile (<lg): stacked cards instead of a cramped fixed-width table —
                  the graph already owns this page's one local horizontal scroller,
                  so the findings table reflows instead of adding a second one. */}
              <div className="flex min-w-0 flex-col gap-3 p-4 lg:hidden">
                {visibleFindings.length === 0 ? (
                  <p className="py-6 text-center text-sm font-normal text-zinc-400">No findings match this filter.</p>
                ) : (
                  visibleFindings.map((f) => {
                    const asset = ASSETS.find((a) => a.id === f.assetId);
                    return (
                      <div key={f.id} className="flex min-w-0 flex-col gap-2 rounded-lg border border-white/10 p-3.5">
                        <div className="flex min-w-0 items-center justify-between gap-2">
                          <span className="min-w-0 truncate text-sm font-medium tabular-nums text-zinc-100">{f.cve}</span>
                          <Badge tone={SEVERITY_BADGE_TONE[f.severity]}>{SEVERITY_LABEL[f.severity]}</Badge>
                        </div>
                        <p className="truncate text-xs font-normal text-zinc-400">{asset?.name ?? f.assetId}</p>
                        <p className="text-xs font-normal leading-relaxed text-zinc-400">{f.summary}</p>
                        <p className="text-xs font-normal text-zinc-400">{STATUS_LABEL[f.status]}</p>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="hidden min-w-0 lg:block">
                <table className="w-full table-fixed border-collapse text-sm">
                  <caption className="sr-only">
                    Security findings for {WINDOW_LABEL[window_].toLowerCase()}, filtered to{" "}
                    {statusFilter === "all" ? "all statuses" : STATUS_LABEL[statusFilter as Finding["status"]]}, sorted by {sortKey}.
                  </caption>
                  <colgroup>
                    <col className="w-[14%]" />
                    <col className="w-[20%]" />
                    <col className="w-[40%]" />
                    <col className="w-[13%]" />
                    <col className="w-[13%]" />
                  </colgroup>
                  <thead>
                    <tr className="border-b border-white/10 bg-white/[0.03] text-left text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                      <th scope="col" className="px-5 py-2.5">CVE</th>
                      <th scope="col" className="px-3 py-2.5">Asset</th>
                      <th scope="col" className="px-3 py-2.5">Summary</th>
                      <th scope="col" aria-sort={sortKey === "severity" ? (sortDir === "asc" ? "ascending" : "descending") : "none"} className="px-3 py-2.5">
                        <SortButton label="Severity" active={sortKey === "severity"} dir={sortDir} onClick={() => toggleSort("severity")} />
                      </th>
                      <th scope="col" aria-sort={sortKey === "status" ? (sortDir === "asc" ? "ascending" : "descending") : "none"} className="px-5 py-2.5">
                        <SortButton label="Status" active={sortKey === "status"} dir={sortDir} onClick={() => toggleSort("status")} />
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleFindings.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-5 py-10 text-center text-sm font-normal text-zinc-400">
                          No findings match this filter.
                        </td>
                      </tr>
                    ) : (
                      visibleFindings.map((f) => {
                        const asset = ASSETS.find((a) => a.id === f.assetId);
                        return (
                          <tr key={f.id} className="border-b border-white/5 last:border-b-0 hover:bg-white/[0.02]">
                            <td className="min-w-0 px-5 py-3 font-medium tabular-nums text-zinc-100">
                              <span className="block truncate whitespace-nowrap">{f.cve}</span>
                            </td>
                            <td className="min-w-0 px-3 py-3 text-zinc-300">
                              <span className="block truncate">{asset?.name ?? f.assetId}</span>
                            </td>
                            <td className="min-w-0 px-3 py-3 text-zinc-400">
                              <span className="block truncate">{f.summary}</span>
                            </td>
                            <td className="min-w-0 px-3 py-3">
                              <Badge tone={SEVERITY_BADGE_TONE[f.severity]}>{SEVERITY_LABEL[f.severity]}</Badge>
                            </td>
                            <td className="min-w-0 px-5 py-3 text-zinc-400">
                              <span className="block truncate whitespace-nowrap">{STATUS_LABEL[f.status]}</span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        </main>
      </div>

      {paletteOpen ? <CommandPalette onClose={() => setPaletteOpen(false)} actions={commandActions} /> : null}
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
