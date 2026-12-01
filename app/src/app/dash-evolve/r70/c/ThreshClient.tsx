"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Columns3, ListFilter, RotateCcw, Rows3, Search } from "lucide-react";
import type { Candidate, Department } from "./lib/data";
import { INITIAL_CANDIDATES, STAGES, computeFunnel, formatCount, nextStageId } from "./lib/data";
import { Sidebar, MobileSidebarDrawer } from "./components/Sidebar";
import { Topbar } from "./components/Topbar";
import { FunnelChart } from "./components/FunnelChart";
import { FilterBar } from "./components/FilterBar";
import { Board } from "./components/Board";
import { CandidateTable } from "./components/CandidateTable";
import { CandidateDetail } from "./components/CandidateDetail";
import { CommandPalette, type PaletteCommand } from "./components/CommandPalette";
import { SegmentedControl } from "./components/ui";

const FUNNEL_ANCHOR_ID = "hiring-funnel";
type View = "board" | "list";

export default function ThreshClient() {
  // Candidate data is the single source of truth: the board, the list table, the funnel and the
  // detail drawer all read from this one array (optionally through the same `filtered` derivation
  // below), so funnel counts and board column counts can never drift apart from one another.
  const [candidates, setCandidates] = useState<Candidate[]>(INITIAL_CANDIDATES);

  const [view, setView] = useState<View>("board");
  const [query, setQuery] = useState("");
  const [activeDepartments, setActiveDepartments] = useState<Department[]>([]);
  const [activeRecruiters, setActiveRecruiters] = useState<string[]>([]);

  // Persisted selection axis: which candidate's detail drawer is open. Independent of the
  // funnel's own ephemeral hover/focus state (that state lives entirely inside FunnelChart and is
  // never read here) — clicking a card never touches the funnel, and hovering the funnel never
  // touches this.
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Stage-advance transition: a candidate briefly fades out of its old column (`movingId`) before
  // the data actually moves it, then gets a short highlight in its new column (`arrivedId`).
  const [movingId, setMovingId] = useState<string | null>(null);
  const [arrivedId, setArrivedId] = useState<string | null>(null);
  const timeouts = useRef<number[]>([]);
  useEffect(() => {
    return () => {
      timeouts.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  function handleAdvance(id: string) {
    const candidate = candidates.find((c) => c.id === id);
    if (!candidate) return;
    const next = nextStageId(candidate.stage);
    if (!next) return;

    setMovingId(id);
    const t1 = window.setTimeout(() => {
      setCandidates((prev) => prev.map((c) => (c.id === id ? { ...c, stage: next, daysInStage: 0, stalled: false } : c)));
      setMovingId(null);
      setArrivedId(id);
      const t2 = window.setTimeout(() => setArrivedId((cur) => (cur === id ? null : cur)), 1100);
      timeouts.current.push(t2);
    }, 160);
    timeouts.current.push(t1);
  }

  function toggleDepartment(d: Department) {
    setActiveDepartments((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));
  }
  function toggleRecruiter(r: string) {
    setActiveRecruiters((prev) => (prev.includes(r) ? prev.filter((x) => x !== r) : [...prev, r]));
  }
  function resetFilters() {
    setQuery("");
    setActiveDepartments([]);
    setActiveRecruiters([]);
  }

  const filteredCandidates = useMemo(() => {
    const q = query.trim().toLowerCase();
    return candidates.filter((c) => {
      if (activeDepartments.length > 0 && !activeDepartments.includes(c.department)) return false;
      if (activeRecruiters.length > 0 && !activeRecruiters.includes(c.recruiter)) return false;
      if (q === "") return true;
      return c.name.toLowerCase().includes(q) || c.role.toLowerCase().includes(q);
    });
  }, [candidates, query, activeDepartments, activeRecruiters]);

  const funnelStats = useMemo(() => computeFunnel(filteredCandidates), [filteredCandidates]);
  const selectedCandidate = useMemo(() => candidates.find((c) => c.id === selectedId) ?? null, [candidates, selectedId]);
  const firstStalled = useMemo(() => filteredCandidates.find((c) => c.stalled) ?? null, [filteredCandidates]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const commands: PaletteCommand[] = [
    { id: "view-board", label: "Switch to board view", hint: "View", icon: Columns3, run: () => setView("board") },
    { id: "view-list", label: "Switch to list view", hint: "View", icon: Rows3, run: () => setView("list") },
    {
      id: "jump-funnel",
      label: "Jump to hiring funnel",
      hint: "Navigate",
      icon: Search,
      run: () => document.getElementById(FUNNEL_ANCHOR_ID)?.scrollIntoView({ behavior: "smooth", block: "start" }),
    },
    { id: "reset-filters", label: "Reset all filters", hint: "Filters", icon: RotateCcw, run: resetFilters },
    ...(firstStalled
      ? [
          {
            id: "open-stalled",
            label: `Open ${firstStalled.name} (stuck in stage)`,
            hint: "Inspect",
            icon: ListFilter,
            run: () => setSelectedId(firstStalled.id),
          },
        ]
      : []),
  ];

  return (
    <div className="flex min-h-screen w-full min-w-0 bg-zinc-950 text-zinc-50">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:rounded-xl focus:bg-rose-400 focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-zinc-950 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-zinc-50"
      >
        Skip to main content
      </a>

      <Sidebar />
      <MobileSidebarDrawer open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} />

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <Topbar onOpenPalette={() => setPaletteOpen(true)} onOpenMobileNav={() => setMobileNavOpen(true)} />

        <main id="main-content" className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div
            className={`mx-auto flex w-full min-w-0 max-w-[1660px] flex-col gap-6 transition-all duration-300 motion-reduce:transition-none motion-reduce:translate-y-0 motion-reduce:opacity-100 ${
              mounted ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"
            }`}
          >
            <div>
              <h1 className="text-2xl font-semibold text-zinc-50 sm:text-[26px]">Hiring pipeline</h1>
              <p className="mt-1 text-sm font-normal text-zinc-400">
                {formatCount(candidates.length)} candidates across {formatCount(STAGES.length)} stages, Sourced through Hired.
              </p>
            </div>

            <section id={FUNNEL_ANCHOR_ID} aria-label="Hiring funnel">
              <FunnelChart stats={funnelStats} />
            </section>

            <FilterBar
              query={query}
              onQueryChange={setQuery}
              activeDepartments={activeDepartments}
              onToggleDepartment={toggleDepartment}
              activeRecruiters={activeRecruiters}
              onToggleRecruiter={toggleRecruiter}
              onReset={resetFilters}
              resultCount={filteredCandidates.length}
            />

            <section aria-label="Pipeline board and list">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-zinc-50 sm:text-xl">Pipeline</h2>
                <SegmentedControl<View>
                  label="Board or list view"
                  value={view}
                  onChange={setView}
                  options={[
                    { key: "board", label: "Board", icon: <Columns3 className="h-3.5 w-3.5" aria-hidden="true" /> },
                    { key: "list", label: "List", icon: <Rows3 className="h-3.5 w-3.5" aria-hidden="true" /> },
                  ]}
                />
              </div>

              <div className="mt-4">
                {view === "board" ? (
                  <Board
                    candidates={filteredCandidates}
                    movingId={movingId}
                    arrivedId={arrivedId}
                    onAdvance={handleAdvance}
                    onOpenDetail={setSelectedId}
                  />
                ) : (
                  <CandidateTable candidates={filteredCandidates} onAdvance={handleAdvance} onOpenDetail={setSelectedId} />
                )}
              </div>
            </section>
          </div>
        </main>
      </div>

      <CandidateDetail candidate={selectedCandidate} onClose={() => setSelectedId(null)} onAdvance={handleAdvance} />
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} commands={commands} />
    </div>
  );
}
