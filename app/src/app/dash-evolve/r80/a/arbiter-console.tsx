"use client";

import { BarChart3, GitCompare, LayoutList, List, SlidersHorizontal } from "lucide-react";
import { useEffect, useState } from "react";
import { ChromeSidebar, type NavKey } from "./chrome-sidebar";
import { ChromeTopbar } from "./chrome-topbar";
import { CommandPalette } from "./command-palette";
import { BASELINE_MODEL_ID, EXTRA_CANDIDATE_MODEL, MODELS, type ModelEntity } from "./data";
import { DecisionPanel } from "./decision-panel";
import { ModelChart, type ChartView } from "./model-chart";
import { ModelRail } from "./model-rail";
import { SegmentedControl } from "./ui/segmented";

type MobilePane = "models" | "chart" | "feed";

export default function ArbiterConsole() {
  const [models, setModels] = useState<ModelEntity[]>(MODELS);
  const [pinnedId, setPinnedId] = useState<string>(BASELINE_MODEL_ID);
  const [view, setView] = useState<ChartView>("distribution");
  const [highlightedBucket, setHighlightedBucket] = useState<number | null>(null);

  const [mobilePane, setMobilePane] = useState<MobilePane>("chart");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [workspace, setWorkspace] = useState("Repick \u2014 Global ops");
  const [activeNav, setActiveNav] = useState<NavKey>("console");
  const [variantAdded, setVariantAdded] = useState(false);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen(true);
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const resolvedPinned = models.find((m) => m.id === pinnedId) ?? models[0];

  function handleAddVariant() {
    if (variantAdded) return;
    setModels((prev) => [...prev, EXTRA_CANDIDATE_MODEL]);
    setVariantAdded(true);
  }

  return (
    <div className="flex h-dvh min-h-dvh w-full overflow-hidden bg-[#09090b] text-zinc-50">
      <a
        href="#main-content"
        className="sr-only rounded-lg bg-rose-500 px-4 py-2.5 text-[13px] font-semibold text-zinc-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus-visible:outline-2 outline-offset-2 outline-zinc-50"
      >
        Skip to main content
      </a>

      <ChromeSidebar
        activeNav={activeNav}
        onNavChange={(k) => {
          setActiveNav(k);
          setMobileNavOpen(false);
        }}
        workspace={workspace}
        onWorkspaceChange={setWorkspace}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <ChromeTopbar
          onOpenPalette={() => setPaletteOpen(true)}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onAddVariant={handleAddVariant}
          variantAdded={variantAdded}
        />

        <main id="main-content" className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {activeNav !== "console" ? (
            <PlaceholderView navKey={activeNav} onBack={() => setActiveNav("console")} />
          ) : (
            <>
              <div className="flex shrink-0 flex-col gap-3 border-b border-white/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div className="min-w-0">
                  <h1 className="truncate font-[var(--font-display-mono)] text-[18px] font-semibold tracking-tight text-zinc-50">
                    Match model console
                  </h1>
                  <p className="mt-0.5 truncate text-[12.5px] text-zinc-400">
                    Live calibration and outcome monitoring across every AI match-scoring variant.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <SegmentedControl<ChartView>
                    aria-label="Chart view"
                    value={view}
                    onChange={setView}
                    options={[
                      { value: "distribution", label: "Distribution", icon: BarChart3 },
                      { value: "calibration", label: "Calibration", icon: GitCompare },
                    ]}
                  />
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-center border-b border-white/10 px-4 py-2 lg:hidden">
                <SegmentedControl<MobilePane>
                  aria-label="Visible pane"
                  value={mobilePane}
                  onChange={setMobilePane}
                  options={[
                    { value: "models", label: "Models", icon: List },
                    { value: "chart", label: "Chart", icon: SlidersHorizontal },
                    { value: "feed", label: "Feed", icon: LayoutList },
                  ]}
                />
              </div>

              <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
                <div className={mobilePane === "models" ? "flex min-h-0 flex-1 lg:flex" : "hidden lg:flex"}>
                  <ModelRail models={models} pinnedId={resolvedPinned.id} onPin={setPinnedId} />
                </div>

                <div className={mobilePane === "chart" ? "flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto lg:flex" : "hidden lg:flex lg:min-w-0 lg:flex-1 lg:flex-col"}>
                  <ModelChart model={resolvedPinned} view={view} highlightedBucket={highlightedBucket} />
                </div>

                <div className={mobilePane === "feed" ? "flex min-h-0 flex-1 lg:flex" : "hidden lg:flex"}>
                  <DecisionPanel modelId={resolvedPinned.id} onRowFocus={setHighlightedBucket} />
                </div>
              </div>
            </>
          )}
        </main>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        models={models}
        onSelectModel={(id) => {
          setPinnedId(id);
          setActiveNav("console");
        }}
        onSelectView={setView}
      />
    </div>
  );
}

const NAV_LABEL: Record<Exclude<NavKey, "console">, string> = {
  models: "Model registry",
  experiments: "Experiments",
  audit: "Audit log",
  settings: "Settings",
};

function PlaceholderView({ navKey, onBack }: { navKey: Exclude<NavKey, "console">; onBack: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
      <p className="text-[13px] font-medium uppercase tracking-wider text-zinc-400">{NAV_LABEL[navKey]}</p>
      <p className="max-w-sm text-[13px] leading-relaxed text-zinc-400">
        This round&rsquo;s prototype only builds out the Console. {NAV_LABEL[navKey]} isn&rsquo;t wired up here.
      </p>
      <button
        type="button"
        onClick={onBack}
        className="mt-1 h-9 rounded-lg bg-rose-500 px-4 text-[13px] font-medium text-zinc-950 hover:bg-rose-400 focus-visible:outline-2 outline-offset-2 outline-rose-400"
      >
        Back to Console
      </button>
    </div>
  );
}
