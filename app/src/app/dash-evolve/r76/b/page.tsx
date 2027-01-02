"use client";

/**
 * Vantage — vendor benchmark cockpit.
 *
 * Selection fan-out trace (read before changing any state below):
 *
 * 1. `activeEntityIds` (entity toggle, the primary comparison-mechanic axis
 *    for this archetype) is read by: EntityToggle (its own pressed state),
 *    RadarChart/BarChart (which datasets are drawn, via ChartCard),
 *    ComparisonTable (which score columns render) and ComparisonSummary
 *    (which cards/ranked rows render). This is intentionally the WIDE axis —
 *    it is the feature the whole page exists to drive.
 *
 * 2. `activeCategoryIds` (category filter) is read by: CategoryFilter (its
 *    own pressed state), RadarChart/BarChart and ComparisonTable (which
 *    attribute axes/rows render). It does NOT reach ComparisonSummary — the
 *    headline and leaderboard always score against the full attribute set,
 *    so narrowing the chart view never silently changes the "official" score.
 *
 * 3. `weightProfileId` is read only by ComparisonSummary (the headline
 *    sentence and the leaderboard cards' rank/score). It does NOT reach
 *    RadarChart, BarChart or ComparisonTable — their numbers are raw
 *    per-attribute scores, unaffected by how those attributes get weighted
 *    into one overall number.
 *
 * 4. Hover/focus state inside RadarChart and BarChart is local to each of
 *    those components (declared with their own `useState`, never lifted
 *    here). Verified by reading both files end to end: the only place either
 *    `hoveredAxisId`/`hoveredId` variable is read is inside that same
 *    component's own tooltip JSX — no prop, callback or module-level value
 *    carries it anywhere else. It therefore cannot touch the table, the
 *    leaderboard or the page header.
 *
 * 5. Sort state inside ComparisonTable is local to that component alone
 *    (same pattern as #4) — it reorders that table's own rows and nothing
 *    else reads it.
 *
 * Axes #4 and #5 are the "independently scoped, single-widget" axes; #1-#3
 * are deliberately wider but each has a distinct, traceable, non-identical
 * read set (#1 touches 4 widgets, #2 touches 3 of those same widgets, #3
 * touches a 4th widget that #1/#2 never reach).
 */

import { useEffect, useRef, useState } from "react";
import {
  ATTRIBUTES,
  CATEGORIES,
  ENTITIES,
  INITIAL_NOTIFICATIONS,
  WEIGHT_PROFILES,
  WORKSPACES,
  type CategoryId,
  type EntityId,
  type WeightProfileId,
} from "./data";
import { rankEntities, strongestAttributeFor } from "./lib/scoring";
import { DISPLAY_STYLE } from "./lib/style";
import { Sidebar, type NavItem } from "./_components/Sidebar";
import { Topbar } from "./_components/Topbar";
import { ChartCard, type ViewMode } from "./_components/ChartCard";
import { ComparisonSummary } from "./_components/ComparisonSummary";
import { ComparisonTable } from "./_components/ComparisonTable";
import { InsightsPanel } from "./_components/InsightsPanel";
import { CommandPalette, type CommandAction } from "./_components/CommandPalette";
import { Toast } from "./_components/Toast";
import { Card } from "./_components/ui/Card";
import { SegmentedControl } from "./_components/ui/SegmentedControl";

const MIN_ENTITIES = 2;
const MIN_CATEGORIES = 2;

export default function Page() {
  const [activeEntityIds, setActiveEntityIds] = useState<EntityId[]>(
    ENTITIES.map((e) => e.id),
  );
  const [activeCategoryIds, setActiveCategoryIds] = useState<CategoryId[]>(
    CATEGORIES.map((c) => c.id),
  );
  const [viewMode, setViewMode] = useState<ViewMode>("radar");
  const [weightProfileId, setWeightProfileId] = useState<WeightProfileId>("balanced");
  const [activeNavId, setActiveNavId] = useState("overview");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [workspaceId, setWorkspaceId] = useState(WORKSPACES[0].id);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimeout = useRef<number | null>(null);
  const searchButtonRef = useRef<HTMLButtonElement | null>(null);

  function showToast(message: string) {
    setToastMessage(message);
    if (toastTimeout.current) window.clearTimeout(toastTimeout.current);
    toastTimeout.current = window.setTimeout(() => setToastMessage(null), 3000);
  }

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

  useEffect(() => {
    return () => {
      if (toastTimeout.current) window.clearTimeout(toastTimeout.current);
    };
  }, []);

  function toggleEntity(id: EntityId) {
    setActiveEntityIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= MIN_ENTITIES) return prev;
        return prev.filter((x) => x !== id);
      }
      return [...prev, id];
    });
  }

  function toggleCategory(id: CategoryId) {
    setActiveCategoryIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= MIN_CATEGORIES) return prev;
        return prev.filter((x) => x !== id);
      }
      return [...prev, id];
    });
  }

  function scrollToSection(targetId: string, navId: string) {
    setActiveNavId(navId);
    setDrawerOpen(false);
    const target = document.getElementById(targetId);
    if (target) {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    }
  }

  function navigate(item: NavItem) {
    scrollToSection(item.targetId, item.id);
  }

  function resetComparison() {
    setActiveEntityIds(ENTITIES.map((e) => e.id));
    setActiveCategoryIds(CATEGORIES.map((c) => c.id));
    setViewMode("radar");
    setWeightProfileId("balanced");
    showToast("Comparison reset to the default view.");
  }

  const visibleAxes = ATTRIBUTES.filter((a) => activeCategoryIds.includes(a.category));
  const activeEntities = ENTITIES.filter((e) => activeEntityIds.includes(e.id));
  const currentProfile = WEIGHT_PROFILES.find((p) => p.id === weightProfileId) ?? WEIGHT_PROFILES[0];
  const ranked = rankEntities(activeEntityIds, ATTRIBUTES, currentProfile);

  const paletteActions: CommandAction[] = [
    {
      id: "view-radar",
      label: "Switch to radar view",
      hint: "View",
      run: () => setViewMode("radar"),
    },
    {
      id: "view-bar",
      label: "Switch to bar view",
      hint: "View",
      run: () => setViewMode("bar"),
    },
    ...WEIGHT_PROFILES.map((profile) => ({
      id: `weight-${profile.id}`,
      label: `Set weighting profile: ${profile.label}`,
      hint: "Weighting",
      run: () => setWeightProfileId(profile.id),
    })),
    {
      id: "jump-comparison",
      label: "Jump to attribute comparison",
      hint: "Go to",
      run: () => scrollToSection("section-comparison", "comparison"),
    },
    {
      id: "jump-vendors",
      label: "Jump to vendor directory",
      hint: "Go to",
      run: () => scrollToSection("section-vendors", "vendors"),
    },
    {
      id: "jump-table",
      label: "Jump to benchmark table",
      hint: "Go to",
      run: () => scrollToSection("section-table", "table"),
    },
    {
      id: "reset",
      label: "Reset comparison to default",
      hint: "Action",
      run: resetComparison,
    },
  ];

  return (
    <div className="flex min-h-screen bg-zinc-950 text-zinc-50">
      <Sidebar
        activeNavId={activeNavId}
        onNavigate={navigate}
        workspaces={WORKSPACES}
        activeWorkspaceId={workspaceId}
        onWorkspaceChange={(id) => {
          setWorkspaceId(id);
          const ws = WORKSPACES.find((w) => w.id === id);
          showToast(`Switched to ${ws?.name ?? "workspace"}.`);
        }}
        drawerOpen={drawerOpen}
        onCloseDrawer={() => setDrawerOpen(false)}
        onSignOut={() => showToast("Signed out of this preview session.")}
        onOpenSettings={() => showToast("Settings are managed by your workspace admin.")}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          onOpenDrawer={() => setDrawerOpen(true)}
          onOpenPalette={() => setPaletteOpen(true)}
          onNewComparison={resetComparison}
          notifications={notifications}
          onMarkAllRead={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
          onOpenSettings={() => showToast("Settings are managed by your workspace admin.")}
          onOpenProfile={() => showToast("Profile editing is managed by your identity provider.")}
          onSignOut={() => showToast("Signed out of this preview session.")}
          searchButtonRef={searchButtonRef}
        />

        <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="grid grid-cols-12 gap-4 sm:gap-5">
            <div id="section-overview" className="col-span-12 min-w-0">
              <h1 style={DISPLAY_STYLE} className="text-3xl font-bold text-zinc-50 sm:text-4xl">
                Vendor Benchmark
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm font-normal text-zinc-400">
                Compare observability vendors across platform, trust and experience signals before you
                renew or switch. Toggle entities, re-weight the methodology, and drill into the raw
                numbers below.
              </p>
            </div>

            <div className="col-span-12 min-w-0">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-bold text-zinc-50">Comparison summary</h2>
                <div className="flex items-center gap-2">
                  <span id="weight-profile-label" className="text-xs font-medium text-zinc-400">
                    Weighting profile
                  </span>
                  <SegmentedControl
                    ariaLabel="Weighting profile"
                    value={weightProfileId}
                    onChange={setWeightProfileId}
                    options={WEIGHT_PROFILES.map((p) => ({ value: p.id, label: p.label }))}
                  />
                </div>
              </div>
              <ComparisonSummary
                ranked={ranked}
                entities={activeEntities}
                profileLabel={currentProfile.label}
                strongestAttribute={(entityId) => strongestAttributeFor(entityId, ATTRIBUTES)}
              />
            </div>

            <div id="section-comparison" className="col-span-12 min-w-0 lg:col-span-7">
              <ChartCard
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                categories={CATEGORIES}
                activeCategoryIds={activeCategoryIds}
                onToggleCategory={toggleCategory}
                entities={ENTITIES}
                activeEntityIds={activeEntityIds}
                onToggleEntity={toggleEntity}
                visibleAxes={visibleAxes}
              />
            </div>

            <div id="section-vendors" className="col-span-12 min-w-0 lg:col-span-5">
              <InsightsPanel />
            </div>

            <div id="section-table" className="col-span-12 min-w-0">
              <Card>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-zinc-50">Benchmark table</h2>
                  <p className="text-sm font-normal text-zinc-400">
                    Sort any column — category and entity selection stay synced with the chart above.
                  </p>
                </div>
                <ComparisonTable axes={visibleAxes} entities={activeEntities} />
              </Card>
            </div>
          </div>
        </main>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        actions={paletteActions}
        triggerRef={searchButtonRef}
      />
      <Toast message={toastMessage} />
    </div>
  );
}
