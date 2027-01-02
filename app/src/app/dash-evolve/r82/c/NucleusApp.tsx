"use client";

import { useEffect, useRef, useState } from "react";
import { ActivityStrip } from "./ActivityStrip";
import { CommandPalette } from "./CommandPalette";
import { DetailDrawer } from "./DetailDrawer";
import { HeroStrip } from "./HeroStrip";
import { ModuleGrid } from "./ModuleGrid";
import { NAV_ITEMS, Sidebar, type ModuleId } from "./Sidebar";
import { Topbar } from "./Topbar";
import { WORKSPACES, type Period } from "./data";
import { FOCUS_RING } from "./ui";

export function NucleusApp() {
  const [workspaceId, setWorkspaceId] = useState(WORKSPACES[0].id);
  const [period, setPeriod] = useState<Period>("30d");
  const [activeModule, setActiveModule] = useState<ModuleId>("home");
  const [openModule, setOpenModule] = useState<Exclude<
    ModuleId,
    "home"
  > | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState("");

  const cardRefs = useRef<Partial<Record<ModuleId, HTMLButtonElement | null>>>(
    {},
  );
  const mainRef = useRef<HTMLDivElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const workspace =
    WORKSPACES.find((w) => w.id === workspaceId) ?? WORKSPACES[0];

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteQuery("");
        setPaletteOpen(true);
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  function focusCard(id: ModuleId) {
    const el = cardRefs.current[id];
    if (!el) return;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    el.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "center",
    });
    window.setTimeout(() => el.focus(), reduceMotion ? 0 : 320);
  }

  function handleSidebarNavigate(id: ModuleId) {
    setActiveModule(id);
    setMobileNavOpen(false);
    if (id === "home") {
      mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    focusCard(id);
  }

  function handlePaletteNavigate(id: ModuleId) {
    setActiveModule(id);
    if (id !== "home") {
      lastTriggerRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      setOpenModule(id);
    }
  }

  function openModuleDetail(id: Exclude<ModuleId, "home">) {
    setActiveModule(id);
    lastTriggerRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setOpenModule(id);
  }

  function closeModuleDetail() {
    setOpenModule(null);
    lastTriggerRef.current?.focus();
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-zinc-50 text-zinc-900">
      <a
        href="#nucleus-main"
        className={`fixed left-3 top-3 z-50 -translate-y-16 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition-transform duration-150 focus:translate-y-0 motion-reduce:transition-none ${FOCUS_RING}`}
      >
        Skip to main content
      </a>

      <Sidebar
        workspaces={WORKSPACES}
        activeWorkspaceId={workspaceId}
        onSwitchWorkspace={setWorkspaceId}
        activeModule={activeModule}
        onNavigate={handleSidebarNavigate}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          workspaceName={workspace.name}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onOpenPalette={() => {
            setPaletteQuery("");
            setPaletteOpen(true);
          }}
          recentActivity={workspace.activity}
        />

        <main
          id="nucleus-main"
          ref={mainRef}
          tabIndex={-1}
          className="flex-1 overflow-y-auto focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sky-600"
        >
          <div className="flex flex-col gap-5 p-4 sm:p-6 lg:p-8">
            <div>
              <h1 className="text-[22px] font-bold tracking-tight text-zinc-900 sm:text-2xl">
                Workspace overview
              </h1>
              <p className="mt-0.5 text-sm text-zinc-500">
                {workspace.name} &middot; {workspace.plan} plan &middot;{" "}
                {NAV_ITEMS.length - 1} modules
              </p>
            </div>

            <HeroStrip
              workspace={workspace}
              period={period}
              onPeriodChange={setPeriod}
            />

            <ModuleGrid
              workspace={workspace}
              onOpen={(id) => id !== "home" && openModuleDetail(id)}
              registerCard={(id, el) => {
                cardRefs.current[id] = el;
              }}
            />

            <ActivityStrip items={workspace.activity} />
          </div>
        </main>
      </div>

      {paletteOpen && (
        <CommandPalette
          onClose={() => setPaletteOpen(false)}
          onNavigate={handlePaletteNavigate}
          presetQuery={paletteQuery}
        />
      )}

      <DetailDrawer
        moduleId={openModule}
        workspace={workspace}
        onClose={closeModuleDetail}
      />
    </div>
  );
}
