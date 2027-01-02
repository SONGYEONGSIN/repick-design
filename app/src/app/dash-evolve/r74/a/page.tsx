"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Wallet, Activity, Radio, TriangleAlert } from "lucide-react";
import {
  FLIGHTS,
  DRAFT_FLIGHT,
  TOTAL_BUDGET,
  TOTAL_SPENT,
  OVERALL_PACING,
  LIVE_COUNT,
  AT_RISK_COUNT,
  NOTIFICATIONS,
  WORKSPACES,
  CHANNELS,
  type ChannelId,
  type Granularity,
} from "./lib/data";
import { formatCompactCurrency } from "./lib/format";
import { Sidebar, MobileDrawer, buildNavItems } from "./components/Sidebar";
import { Topbar } from "./components/Topbar";
import { CommandPalette, type CommandAction } from "./components/CommandPalette";
import { Timeline } from "./components/Timeline";
import { FlightTable } from "./components/FlightTable";
import { FilterBar } from "./components/FilterBar";
import { PinnedCard } from "./components/PinnedCard";
import { DetailDrawer } from "./components/DetailDrawer";

const ACCENT = "#F97316";

function KpiTile({
  icon: Icon,
  label,
  value,
  caption,
  tone = "neutral",
}: {
  icon: typeof Wallet;
  label: string;
  value: string;
  caption: string;
  tone?: "neutral" | "accent";
}) {
  return (
    <div className="col-span-6 rounded-2xl border border-white/10 bg-zinc-900/60 p-4 sm:p-5 xl:col-span-3">
      <div className="flex items-center gap-2">
        <span
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
          style={{ backgroundColor: tone === "accent" ? `${ACCENT}26` : "rgba(255,255,255,0.06)", color: tone === "accent" ? "#FDBA74" : "#a1a1aa" }}
        >
          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <span className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">{label}</span>
      </div>
      <p className="mt-3 font-[family-name:var(--font-display-wide)] text-2xl font-semibold tabular-nums text-zinc-50">{value}</p>
      <p className="mt-1 text-xs font-normal text-zinc-400">{caption}</p>
    </div>
  );
}

export default function Page() {
  // --- App shell / chrome state ---
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [activeNavId, setActiveNavId] = useState("overview");
  const [workspaceIndex, setWorkspaceIndex] = useState(0);
  const [readIds, setReadIds] = useState<string[]>(NOTIFICATIONS.filter((n) => n.read).map((n) => n.id));

  // --- Independently-scoped widget state. Each of these is written by a
  // disjoint set of controls and read by a disjoint set of components —
  // none of them funnels into one shared "selection" that forces every
  // widget to recompute together. ---
  const [draftAdded, setDraftAdded] = useState(false); // written only by Topbar's primary action + its palette twin
  const [channelFilter, setChannelFilter] = useState<ChannelId | "all">("all"); // written only by FilterBar
  const [granularity, setGranularity] = useState<Granularity>("week"); // written only by Timeline's own toggle
  const [pinnedId, setPinnedId] = useState<string | null>(null); // written by a bar click or a table pin icon; read only by PinnedCard + the two bar/row highlights
  const [hoverId, setHoverId] = useState<string | null>(null); // ephemeral — written by bar hover/focus, read only by the shared inspector line, never persisted
  const [detailOpen, setDetailOpen] = useState(false); // written only by PinnedCard's "View full detail" button and the drawer's own close/Escape
  const [compact, setCompact] = useState(false); // written only by the avatar menu's density toggle, read only by FlightTable's padding

  const topRef = useRef<HTMLDivElement>(null);
  const scheduleRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const mainHeadingRef = useRef<HTMLHeadingElement>(null);
  const detailTriggerRef = useRef<HTMLButtonElement>(null);

  const workspace = WORKSPACES[workspaceIndex];

  const flights = useMemo(() => (draftAdded ? [...FLIGHTS, DRAFT_FLIGHT] : FLIGHTS), [draftAdded]);
  const visibleFlights = useMemo(
    () => (channelFilter === "all" ? flights : flights.filter((f) => f.channel === channelFilter)),
    [flights, channelFilter]
  );
  const pinnedFlight = useMemo(() => flights.find((f) => f.id === pinnedId) ?? null, [flights, pinnedId]);

  const toggleRead = useCallback((id: string) => {
    setReadIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }, []);

  const togglePin = useCallback((id: string) => {
    setPinnedId((cur) => (cur === id ? null : id));
    // Changing which flight is pinned always closes the detail drawer — it
    // must be re-opened deliberately for whichever flight ends up pinned,
    // rather than silently following a pin change while already open.
    setDetailOpen(false);
  }, []);

  const cycleWorkspace = useCallback(() => {
    setWorkspaceIndex((i) => (i + 1) % WORKSPACES.length);
  }, []);

  const scrollTo = useCallback((navId: string, key: "top" | "schedule" | "table") => {
    setActiveNavId(navId);
    setMobileNavOpen(false);
    const el = key === "top" ? topRef.current : key === "schedule" ? scheduleRef.current : tableRef.current;
    if (!el) return;
    const reduceMotion = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }, []);

  // Built inline (not memoized) on every render — a plain object literal is
  // cheap enough, and it sidesteps any question of when the ref reads inside
  // `scrollTo`'s closures are allowed to happen relative to a memo factory.
  const navItems = buildNavItems({
    onOverview: () => scrollTo("overview", "top"),
    onSchedule: () => scrollTo("schedule", "schedule"),
    onTable: () => scrollTo("flights", "table"),
  });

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

  const closePalette = useCallback(() => {
    setPaletteOpen(false);
    mainHeadingRef.current?.focus();
  }, []);

  const closeDetail = useCallback(() => {
    setDetailOpen(false);
    detailTriggerRef.current?.focus();
  }, []);

  const actions: CommandAction[] = useMemo(() => {
    const list: CommandAction[] = [
      { id: "overview", label: "Go to overview", hint: "Scroll to the top of the page", onSelect: () => scrollTo("overview", "top") },
      { id: "schedule", label: "Go to flight schedule", hint: "Scroll to the Gantt timeline", onSelect: () => scrollTo("schedule", "schedule") },
      { id: "flights", label: "Go to all flights", hint: "Scroll to the flights table", onSelect: () => scrollTo("flights", "table") },
      {
        id: "draft",
        label: draftAdded ? "Remove draft flight" : "Add draft flight",
        hint: draftAdded ? "Removes the Q2 Preview draft from the schedule" : "Adds a draft Q2 Preview flight to the schedule",
        onSelect: () => setDraftAdded((v) => !v),
      },
      { id: "gran-week", label: "Set view: Week", hint: "Show the schedule in 12 weekly columns", onSelect: () => setGranularity("week") },
      { id: "gran-month", label: "Set view: Month", hint: "Show the schedule in 3 monthly columns", onSelect: () => setGranularity("month") },
      { id: "filter-all", label: "Show all channels", hint: "Clear the channel filter", onSelect: () => setChannelFilter("all") },
      ...CHANNELS.map((c) => ({
        id: `filter-${c.id}`,
        label: `Filter to ${c.label}`,
        hint: "Show only this channel's flights",
        onSelect: () => setChannelFilter(c.id),
      })),
    ];
    return list;
  }, [draftAdded, scrollTo]);

  return (
    <div className="flex min-h-screen bg-zinc-950 text-zinc-50">
      <Sidebar workspace={workspace} onCycleWorkspace={cycleWorkspace} navItems={navItems} activeId={activeNavId} />
      <MobileDrawer
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        workspace={workspace}
        onCycleWorkspace={cycleWorkspace}
        navItems={navItems}
        activeId={activeNavId}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onOpenPalette={() => setPaletteOpen(true)}
          onToggleDraft={() => setDraftAdded((v) => !v)}
          draftAdded={draftAdded}
          readIds={readIds}
          onToggleRead={toggleRead}
          onCycleWorkspace={cycleWorkspace}
          compact={compact}
          onToggleCompact={() => setCompact((v) => !v)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
          <div ref={topRef} />
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1
                ref={mainHeadingRef}
                tabIndex={-1}
                className="font-[family-name:var(--font-display-wide)] text-2xl font-semibold text-zinc-50 outline-none"
              >
                Campaign flighting
              </h1>
              <p className="mt-1 text-sm font-normal text-zinc-400">{workspace} · Q1 flighting calendar</p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-12 gap-4 sm:gap-5">
            <KpiTile icon={Wallet} label="Total budget" value={formatCompactCurrency(TOTAL_BUDGET)} caption={`Across ${FLIGHTS.length} committed flights`} />
            <KpiTile
              icon={Activity}
              label="Spent to date"
              value={formatCompactCurrency(TOTAL_SPENT)}
              caption={`${OVERALL_PACING}% of total budget paced`}
            />
            <KpiTile icon={Radio} label="Live now" value={String(LIVE_COUNT)} caption="Flights currently running" tone="accent" />
            <KpiTile
              icon={TriangleAlert}
              label="At risk"
              value={String(AT_RISK_COUNT)}
              caption="Flights pacing over budget"
              tone={AT_RISK_COUNT > 0 ? "accent" : "neutral"}
            />
          </div>

          <div ref={scheduleRef} className="mt-8">
            <div className="mb-4">
              <FilterBar value={channelFilter} onChange={setChannelFilter} />
            </div>
            <Timeline
              flights={visibleFlights}
              granularity={granularity}
              onGranularityChange={setGranularity}
              pinnedId={pinnedId}
              onTogglePin={togglePin}
              hoverId={hoverId}
              onHoverChange={setHoverId}
            />
          </div>

          {/* Table and pinned card stack full-width rather than sitting
              side by side in a fixed sidebar column — at 1280px a 320px
              companion column would squeeze the table's 7 columns below a
              comfortable per-cell width. Full width at every breakpoint
              keeps the colgroup percentages below honest. */}
          <div ref={tableRef} className="mt-8 min-w-0">
            <FlightTable flights={visibleFlights} pinnedId={pinnedId} onTogglePin={togglePin} compact={compact} />
          </div>
          <div className="mt-5 min-w-0">
            <PinnedCard ref={detailTriggerRef} flight={pinnedFlight} onOpenDetail={() => setDetailOpen(true)} />
          </div>
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={closePalette} actions={actions} />
      <DetailDrawer open={detailOpen} flight={pinnedFlight} onClose={closeDetail} />
    </div>
  );
}
