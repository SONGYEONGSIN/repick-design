"use client";

import { BarChart3, GitCompare, LayoutList, List, SlidersHorizontal } from "lucide-react";
import { useEffect, useState } from "react";
import { ChromeSidebar, type NavKey } from "./chrome-sidebar";
import { ChromeTopbar } from "./chrome-topbar";
import { CommandPalette } from "./command-palette";
import { BASELINE_VARIANT_ID, QUEUED_VARIANT, VARIANTS, type ScoringVariant } from "./data";
import { ScoreChart, type ChartView } from "./score-chart";
import { SegmentedControl } from "./ui/segmented";
import { VariantRail } from "./variant-rail";
import { VerdictPanel } from "./verdict-panel";

type MobilePane = "variants" | "chart" | "rulings";

export default function CalibrateConsole() {
  const [variants, setVariants] = useState<ScoringVariant[]>(VARIANTS);
  const [focusedId, setFocusedId] = useState<string>(BASELINE_VARIANT_ID);
  const [view, setView] = useState<ChartView>("volume");
  const [tracedBin, setTracedBin] = useState<number | null>(null);

  const [mobilePane, setMobilePane] = useState<MobilePane>("chart");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [workspace, setWorkspace] = useState("Repick \u2014 North America ops");
  const [activeNav, setActiveNav] = useState<NavKey>("console");
  const [variantRegistered, setVariantRegistered] = useState(false);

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

  const focusedVariant = variants.find((v) => v.id === focusedId) ?? variants[0];

  function handleRegisterVariant() {
    if (variantRegistered) return;
    setVariants((prev) => [...prev, QUEUED_VARIANT]);
    setVariantRegistered(true);
  }

  return (
    <div className="flex h-dvh min-h-dvh w-full overflow-hidden bg-white text-zinc-900">
      <a
        href="#main-content"
        className="sr-only rounded-lg bg-rose-600 px-4 py-2.5 text-[13px] font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus-visible:outline-2 outline-offset-2 outline-zinc-900"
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
          onRegisterVariant={handleRegisterVariant}
          variantRegistered={variantRegistered}
        />

        <main id="main-content" className="flex min-h-0 flex-1 flex-col overflow-hidden">
          {activeNav !== "console" ? (
            <PlaceholderView navKey={activeNav} onBack={() => setActiveNav("console")} />
          ) : (
            <>
              <div className="flex shrink-0 flex-col gap-3 border-b border-zinc-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div className="min-w-0">
                  <h1 className="truncate font-[var(--font-display-mono)] text-[18px] font-semibold tracking-tight text-zinc-900">
                    Calibrate
                  </h1>
                  <p className="mt-0.5 truncate text-[12.5px] text-zinc-500">
                    Live calibration and ruling-outcome monitoring across every AI match-scoring variant.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <SegmentedControl<ChartView>
                    aria-label="Chart view"
                    value={view}
                    onChange={setView}
                    options={[
                      { value: "volume", label: "Volume", icon: BarChart3 },
                      { value: "calibration", label: "Calibration", icon: GitCompare },
                    ]}
                  />
                </div>
              </div>

              <div className="flex shrink-0 items-center justify-center border-b border-zinc-200 px-4 py-2 lg:hidden">
                <SegmentedControl<MobilePane>
                  aria-label="Visible pane"
                  value={mobilePane}
                  onChange={setMobilePane}
                  options={[
                    { value: "variants", label: "Variants", icon: List },
                    { value: "chart", label: "Chart", icon: SlidersHorizontal },
                    { value: "rulings", label: "Rulings", icon: LayoutList },
                  ]}
                />
              </div>

              <div className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
                <div className={mobilePane === "variants" ? "flex min-h-0 flex-1 lg:flex" : "hidden lg:flex"}>
                  <VariantRail variants={variants} focusedId={focusedVariant.id} onFocus={setFocusedId} />
                </div>

                <div className={mobilePane === "chart" ? "flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto lg:flex" : "hidden lg:flex lg:min-w-0 lg:flex-1 lg:flex-col"}>
                  <ScoreChart variant={focusedVariant} view={view} tracedBin={tracedBin} />
                </div>

                <div className={mobilePane === "rulings" ? "flex min-h-0 flex-1 lg:flex" : "hidden lg:flex"}>
                  <VerdictPanel variantId={focusedVariant.id} onRowTrace={setTracedBin} />
                </div>
              </div>
            </>
          )}
        </main>
      </div>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        variants={variants}
        onSelectVariant={(id) => {
          setFocusedId(id);
          setActiveNav("console");
        }}
        onSelectView={setView}
      />
    </div>
  );
}

const NAV_LABEL: Record<Exclude<NavKey, "console">, string> = {
  registry: "Variant registry",
  experiments: "Experiments",
  audit: "Audit log",
  settings: "Settings",
};

function PlaceholderView({ navKey, onBack }: { navKey: Exclude<NavKey, "console">; onBack: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
      <p className="text-[13px] font-medium uppercase tracking-wider text-zinc-500">{NAV_LABEL[navKey]}</p>
      <p className="max-w-sm text-[13px] leading-relaxed text-zinc-500">
        This round&rsquo;s prototype only builds out the Console. {NAV_LABEL[navKey]} isn&rsquo;t wired up here.
      </p>
      <button
        type="button"
        onClick={onBack}
        className="mt-1 h-9 rounded-lg bg-rose-600 px-4 text-[13px] font-medium text-white hover:bg-rose-700 focus-visible:outline-2 outline-offset-2 outline-rose-600"
      >
        Back to Console
      </button>
    </div>
  );
}
