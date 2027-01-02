"use client";

import { useEffect, useState } from "react";
import CategoryBoard from "./CategoryBoard";
import DeltaChart from "./DeltaChart";
import HeaderBar from "./HeaderBar";
import HeroStrip from "./HeroStrip";
import NavRail from "./NavRail";
import QueueTable from "./QueueTable";
import QuickFind from "./QuickFind";
import { DEFAULT_PINNED_ID, NEXT_ESCALATION_ID, type CategoryId } from "./data";
import { APP_BG, INK_PRIMARY, cls } from "./theme";

const SECTION_HEADING_ID: Record<string, string> = {
  overview: "hero-heading",
  queue: "queue-heading",
  categories: "category-board-heading",
};

function scrollToSection(navId: string) {
  const headingId = SECTION_HEADING_ID[navId];
  if (!headingId) return;
  const el = document.getElementById(headingId);
  if (!el) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

export default function AppFrame() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [activeNavId, setActiveNavId] = useState("overview");

  // Selection axis #1 — persisting, click-driven from the queue table (or the
  // topbar's primary action, or the command palette). Its only consumer is the
  // hero band's pinned-item chip.
  const [pinnedId, setPinnedId] = useState<string | null>(DEFAULT_PINNED_ID);

  // A third, independent axis — the category view toggle shared only between
  // the dominant chart and its adjacent category panel. Neither the pin above
  // nor the chart's own ephemeral hover state (kept local inside DeltaChart)
  // ever reads or writes this.
  const [selectedCategoryId, setSelectedCategoryId] = useState<CategoryId | "all">("all");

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

  function handleNavigate(navId: string) {
    setActiveNavId(navId);
    scrollToSection(navId);
  }

  function handleReviewNextEscalation() {
    setPinnedId(NEXT_ESCALATION_ID);
    setActiveNavId("queue");
    scrollToSection("queue");
  }

  return (
    <div className={cls("flex min-h-dvh overflow-x-hidden", APP_BG, INK_PRIMARY)}>
      <a
        href="#main-content"
        className="sr-only rounded-lg bg-[#14B8A6] px-4 py-2.5 text-sm font-medium text-[#09090B] focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-50"
      >
        Skip to main content
      </a>

      <NavRail mobileOpen={mobileNavOpen} onCloseMobile={() => setMobileNavOpen(false)} activeId={activeNavId} onNavigate={handleNavigate} />

      <div className="flex min-w-0 flex-1 flex-col">
        <HeaderBar onOpenSearch={() => setPaletteOpen(true)} onOpenMobileNav={() => setMobileNavOpen(true)} onReviewNextEscalation={handleReviewNextEscalation} />

        <main id="main-content" className="min-w-0 flex-1 px-4 py-6 sm:px-6 xl:px-8">
          <div className="mx-auto w-full max-w-[1680px]">
            <div className="grid grid-cols-1 gap-4 sm:gap-5 lg:grid-cols-12 lg:gap-6">
              <div className="min-w-0 lg:col-span-12">
                <HeroStrip pinnedId={pinnedId} onUnpin={() => setPinnedId(null)} />
              </div>

              <div className="min-w-0 lg:col-span-8">
                <DeltaChart selectedCategoryId={selectedCategoryId} onSelectCategory={setSelectedCategoryId} />
              </div>
              <div className="min-w-0 lg:col-span-4">
                <CategoryBoard selectedCategoryId={selectedCategoryId} onSelectCategory={setSelectedCategoryId} />
              </div>

              <div className="min-w-0 lg:col-span-12">
                <QueueTable pinnedId={pinnedId} onPin={setPinnedId} />
              </div>
            </div>
          </div>
        </main>
      </div>

      {paletteOpen ? (
        <QuickFind
          onClose={() => setPaletteOpen(false)}
          onNavigate={handleNavigate}
          onSelectCategory={(id) => {
            setSelectedCategoryId(id);
            setActiveNavId("categories");
            scrollToSection("categories");
          }}
          onSelectItem={(id) => {
            setPinnedId(id);
            setActiveNavId("queue");
            scrollToSection("queue");
          }}
        />
      ) : null}
    </div>
  );
}
