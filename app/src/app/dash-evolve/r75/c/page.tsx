"use client";

/**
 * Tideline — the shared delivery calendar & board for a creative-studio ops team.
 *
 * Macro skeleton: a view toggle switches the hero between a full month calendar and a four-column
 * kanban board — whichever is active fills most of the content area, with a persistent-count rollup
 * strip above it and a detail side panel beside it. There is no KPI-row-plus-small-widget layout;
 * the calendar/board is the entire reason the page exists.
 *
 * Independently-scoped reactions (see the nuance called out in the brief):
 *  - `selection` (click a day or a card) drives ONLY `DetailPanel`.
 *  - `hoveredWeekday` / `hoveredStatus` (hover or focus a weekday/column header) drives ONLY the
 *    highlighted tile in `RollupStrip`. Selecting a day/card never touches the rollup, and
 *    hovering a header never touches the detail panel or the selection itself.
 *  - `activeDisciplines` (the filter chips) is a third, independent axis: it narrows what the
 *    calendar, board, rollup and detail panel all show, but it never selects or hovers anything.
 */

import { useEffect, useMemo, useState } from "react";
import { CalendarCheck2, CalendarDays, Check, Columns3, Filter, Plus, Tag } from "lucide-react";
import { Sidebar, MobileSidebarDrawer, type NavId } from "./components/Sidebar";
import { Topbar } from "./components/Topbar";
import { CommandPalette, type PaletteCommand } from "./components/CommandPalette";
import { FilterBar } from "./components/FilterBar";
import { RollupStrip } from "./components/RollupStrip";
import { CalendarView } from "./components/CalendarView";
import { BoardView } from "./components/BoardView";
import { DetailPanel, type Selection } from "./components/DetailPanel";
import { SegmentedControl } from "./components/ui";
import {
  ANCHOR_DATE,
  BASE_ITEMS,
  DISCIPLINE_META,
  DISCIPLINE_ORDER,
  DRAFT_ITEM,
  MONTH_LABEL,
  STATUS_META,
  STATUS_ORDER,
  WEEKDAY_LABELS,
  disciplineTotals,
  statusTotals,
  weekdayTotals,
  type Discipline,
} from "./lib/data";

type View = "calendar" | "board";

export default function Page() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [activeNavId, setActiveNavId] = useState<NavId>("calendar");
  const [view, setView] = useState<View>("calendar");
  const [draftAdded, setDraftAdded] = useState(false);
  const [activeDisciplines, setActiveDisciplines] = useState<Set<Discipline>>(() => new Set());
  const [selection, setSelection] = useState<Selection>({ kind: "day", date: ANCHOR_DATE });
  const [hoveredWeekday, setHoveredWeekday] = useState<number | null>(null);
  const [hoveredStatus, setHoveredStatus] = useState<string | null>(null);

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

  const allItems = useMemo(() => (draftAdded ? [...BASE_ITEMS, DRAFT_ITEM] : BASE_ITEMS), [draftAdded]);
  const visibleItems = useMemo(
    () => (activeDisciplines.size === 0 ? allItems : allItems.filter((it) => activeDisciplines.has(it.discipline))),
    [allItems, activeDisciplines]
  );
  const disciplineFilterTotals = useMemo(() => disciplineTotals(allItems), [allItems]);

  const rollupGroups = useMemo(() => {
    if (view === "calendar") {
      const totals = weekdayTotals(visibleItems);
      return WEEKDAY_LABELS.map((label, i) => ({ key: String(i), label, count: totals[i] }));
    }
    const totals = statusTotals(visibleItems);
    return STATUS_ORDER.map((s) => ({ key: s, label: STATUS_META[s].label, count: totals[s] }));
  }, [view, visibleItems]);
  const hoveredKey = view === "calendar" ? (hoveredWeekday === null ? null : String(hoveredWeekday)) : hoveredStatus;

  function handleNavSelect(id: NavId) {
    setActiveNavId(id);
    if (id === "calendar" || id === "board") setView(id);
  }

  function handleViewChange(v: View) {
    setView(v);
    setActiveNavId(v);
  }

  function toggleDiscipline(d: Discipline) {
    setActiveDisciplines((prev) => {
      const next = new Set(prev);
      if (next.has(d)) next.delete(d);
      else next.add(d);
      return next;
    });
  }

  const commands: PaletteCommand[] = useMemo(() => {
    const list: PaletteCommand[] = [
      { id: "view-calendar", group: "View", label: "Switch to Calendar view", hint: "Show the month grid", icon: CalendarDays, run: () => handleViewChange("calendar") },
      { id: "view-board", group: "View", label: "Switch to Board view", hint: "Show the status columns", icon: Columns3, run: () => handleViewChange("board") },
      { id: "today", group: "Navigate", label: "Go to today", hint: fmtAnchor(), icon: CalendarCheck2, run: () => setSelection({ kind: "day", date: ANCHOR_DATE }) },
      {
        id: "draft",
        group: "Action",
        label: draftAdded ? "Remove draft deliverable" : "Add draft deliverable",
        hint: draftAdded ? "Removes the Dec 22 brand sprint draft" : "Adds a Dec 22 brand sprint draft to Backlog",
        icon: draftAdded ? Check : Plus,
        run: () => setDraftAdded((v) => !v),
      },
      { id: "filter-all", group: "Filter", label: "Show all disciplines", hint: "Clear the discipline filter", icon: Filter, run: () => setActiveDisciplines(new Set()) },
      ...DISCIPLINE_ORDER.map((d) => ({
        id: `filter-${d}`,
        group: "Filter",
        label: `Filter to ${DISCIPLINE_META[d].label} only`,
        hint: `${disciplineFilterTotals[d]} deliverables`,
        icon: Tag,
        run: () => setActiveDisciplines(new Set([d])),
      })),
    ];
    return list;
  }, [draftAdded, disciplineFilterTotals]);

  return (
    <div className="flex min-h-screen w-full bg-zinc-950 text-zinc-50">
      <Sidebar activeNavId={activeNavId} onNavSelect={handleNavSelect} />
      <MobileSidebarDrawer open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} activeNavId={activeNavId} onNavSelect={handleNavSelect} />

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <Topbar
          onOpenPalette={() => setPaletteOpen(true)}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onToggleDraft={() => setDraftAdded((v) => !v)}
          draftAdded={draftAdded}
        />

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold text-zinc-50" style={{ fontFamily: "var(--font-display-wide)" }}>
                Delivery schedule
              </h1>
              <p className="mt-1 text-sm font-normal text-zinc-400">
                Lumen Studio &middot; {MONTH_LABEL} &middot; {visibleItems.length} deliverable{visibleItems.length === 1 ? "" : "s"}
              </p>
            </div>
            <SegmentedControl<View>
              label="View"
              value={view}
              onChange={handleViewChange}
              options={[
                { value: "calendar", label: "Calendar", icon: <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> },
                { value: "board", label: "Board", icon: <Columns3 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> },
              ]}
            />
          </div>

          <div className="mt-5 min-w-0">
            <FilterBar active={activeDisciplines} onToggle={toggleDiscipline} onClear={() => setActiveDisciplines(new Set())} totals={disciplineFilterTotals} />
          </div>

          <div className="mt-5 min-w-0">
            <RollupStrip heading={view === "calendar" ? "Weekday totals" : "Column totals"} groups={rollupGroups} hoveredKey={hoveredKey} />
          </div>

          <div className="mt-5 grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-12">
            <section aria-labelledby="hero-heading" className="min-w-0 lg:col-span-8">
              <h2 id="hero-heading" className="mb-3 text-sm font-semibold text-zinc-50">
                {view === "calendar" ? `${MONTH_LABEL} calendar` : "Delivery board"}
              </h2>
              <div className="min-w-0 rounded-2xl border border-white/10 bg-zinc-900 p-3 sm:p-4">
                {view === "calendar" ? (
                  <CalendarView
                    items={visibleItems}
                    selectedDate={selection.kind === "day" ? selection.date : ""}
                    onSelectDay={(date) => setSelection({ kind: "day", date })}
                    hoveredWeekday={hoveredWeekday}
                    onHoverWeekday={setHoveredWeekday}
                  />
                ) : (
                  <BoardView
                    items={visibleItems}
                    selectedItemId={selection.kind === "item" ? selection.id : null}
                    onSelectItem={(id) => setSelection({ kind: "item", id })}
                    hoveredStatus={hoveredStatus}
                    onHoverStatus={setHoveredStatus}
                  />
                )}
              </div>
            </section>

            <section aria-labelledby="detail-heading" className="min-w-0 lg:col-span-4">
              <h2 id="detail-heading" className="mb-3 text-sm font-semibold text-zinc-50">
                Deliverable detail
              </h2>
              <div className="min-w-0 rounded-2xl border border-white/10 bg-zinc-900 p-4 lg:sticky lg:top-24">
                <DetailPanel selection={selection} visibleItems={visibleItems} allItems={allItems} />
              </div>
            </section>
          </div>
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} commands={commands} />
    </div>
  );
}

function fmtAnchor(): string {
  return "Selects December 11, 2026 in the detail panel";
}
