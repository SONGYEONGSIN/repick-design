"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { ChartNoAxesColumnDecreasing, LayoutDashboard, Filter, Users, Rows3, Settings, ChevronsUpDown, X, LogOut, Moon } from "lucide-react";
import { FOCUS, TEXT_AUX, TEXT_PRIMARY, cx } from "../lib/ui";

export type NavKey = "overview" | "funnels" | "cohorts" | "audiences" | "settings";

const WORKSPACES = ["Northwind Labs", "Northwind Labs — EU"];

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  activeNav: NavKey;
  onNavigate: (key: NavKey) => void;
}

/** The same sidebar markup (`renderBody`) backs both the fixed desktop rail and the mobile
 *  drawer — so `onNavigate` and every other handler here is wired identically on both, never
 *  only threaded through on one of them. */
export function Sidebar({ mobileOpen, onCloseMobile, activeNav, onNavigate }: SidebarProps) {
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [workspace, setWorkspace] = useState(WORKSPACES[0]);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [nightShiftAlerts, setNightShiftAlerts] = useState(true);
  const [signedOut, setSignedOut] = useState(false);
  // The sidebar body is mounted twice at once — once (CSS-hidden) in the always-present desktop
  // rail, once in the mobile drawer when it's open — so each copy gets its OWN ref pair. Sharing
  // one ref object between both would have the mobile copy's unmount null out `.current` for the
  // desktop copy too, silently breaking its click-outside-close after the drawer had opened once.
  const workspaceRefDesktop = useRef<HTMLDivElement>(null);
  const workspaceRefMobile = useRef<HTMLDivElement>(null);
  const userMenuRefDesktop = useRef<HTMLDivElement>(null);
  const userMenuRefMobile = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      const target = e.target as Node;
      const insideWorkspace = workspaceRefDesktop.current?.contains(target) || workspaceRefMobile.current?.contains(target);
      const insideUserMenu = userMenuRefDesktop.current?.contains(target) || userMenuRefMobile.current?.contains(target);
      if (!insideWorkspace) setWorkspaceOpen(false);
      if (!insideUserMenu) setUserMenuOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const navItems: { key: NavKey; label: string; icon: typeof LayoutDashboard }[] = [
    { key: "overview", label: "Overview", icon: LayoutDashboard },
    { key: "funnels", label: "Funnels", icon: Filter },
    { key: "cohorts", label: "Cohorts", icon: Rows3 },
    { key: "audiences", label: "Audiences", icon: Users },
    { key: "settings", label: "Settings", icon: Settings },
  ];

  function renderBody(workspaceRef: RefObject<HTMLDivElement | null>, userMenuRef: RefObject<HTMLDivElement | null>) {
    return (
    <div className="flex h-full w-full min-w-0 flex-col bg-zinc-950">
      <div className="flex h-16 items-center justify-between gap-2 border-b border-white/10 px-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-amber-400 text-zinc-950">
            <ChartNoAxesColumnDecreasing className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <span className={cx("truncate text-lg font-bold tracking-tight", TEXT_PRIMARY)} style={{ fontFamily: "var(--font-display-grotesk)" }}>
            Pathlight
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className={cx("flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-zinc-400 hover:bg-white/[0.06] lg:hidden", FOCUS)}
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="border-b border-white/10 p-3" ref={workspaceRef}>
        <div className="relative">
          <button
            type="button"
            onClick={() => setWorkspaceOpen((v) => !v)}
            aria-haspopup="menu"
            aria-expanded={workspaceOpen}
            className={cx("flex h-11 w-full min-w-0 items-center justify-between gap-2 rounded-md border border-white/10 bg-zinc-900 px-3 text-left text-sm font-medium text-zinc-200 hover:bg-white/[0.06]", FOCUS)}
          >
            <span className="truncate">{workspace}</span>
            <ChevronsUpDown className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
          </button>
          {workspaceOpen && (
            <div role="menu" aria-label="Switch workspace" className="absolute left-0 right-0 top-[calc(100%+4px)] z-20 overflow-hidden rounded-md border border-white/10 bg-zinc-900 shadow-xl shadow-black/40">
              {WORKSPACES.map((w) => (
                <button
                  key={w}
                  type="button"
                  role="menuitemradio"
                  aria-checked={w === workspace}
                  onClick={() => {
                    setWorkspace(w);
                    setWorkspaceOpen(false);
                  }}
                  className={cx("flex h-11 w-full items-center px-3 text-left text-sm hover:bg-white/[0.06]", FOCUS, w === workspace ? "font-medium text-amber-400" : "font-normal text-zinc-300")}
                >
                  {w}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-3" aria-label="Primary">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeNav === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onNavigate(item.key)}
              aria-current={active ? "page" : undefined}
              className={cx("flex h-11 w-full min-w-0 items-center gap-3 rounded-md px-3 text-sm font-medium", FOCUS, active ? "bg-amber-400/10 text-amber-400" : cx(TEXT_AUX, "hover:bg-white/[0.05] hover:text-zinc-100"))}
            >
              <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3" ref={userMenuRef}>
        <div className="relative">
          {userMenuOpen && (
            <div role="menu" aria-label="Account menu" className="absolute bottom-[calc(100%+4px)] left-0 right-0 z-20 overflow-hidden rounded-md border border-white/10 bg-zinc-900 shadow-xl shadow-black/40">
              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={nightShiftAlerts}
                onClick={() => setNightShiftAlerts((v) => !v)}
                className={cx("flex h-11 w-full items-center gap-3 px-3 text-left text-sm font-normal text-zinc-300 hover:bg-white/[0.06]", FOCUS)}
              >
                <Moon className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                Night-shift alerts
                <span className={cx("ml-auto text-xs font-normal", TEXT_AUX)}>{nightShiftAlerts ? "On" : "Off"}</span>
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setSignedOut(true);
                  setUserMenuOpen(false);
                }}
                className={cx("flex h-11 w-full items-center gap-3 px-3 text-left text-sm font-normal text-zinc-300 hover:bg-white/[0.06]", FOCUS)}
              >
                <LogOut className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                Sign out
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => setUserMenuOpen((v) => !v)}
            aria-haspopup="menu"
            aria-expanded={userMenuOpen}
            className={cx("flex h-11 w-full min-w-0 items-center gap-2.5 rounded-md px-2 text-left hover:bg-white/[0.05]", FOCUS)}
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-bold text-zinc-200">RK</span>
            <span className="min-w-0 flex-1">
              <span className={cx("block truncate text-sm font-medium", TEXT_PRIMARY)}>Rhea Kapoor</span>
              <span className={cx("block truncate text-xs font-normal", TEXT_AUX)}>Growth lead</span>
            </span>
            <ChevronsUpDown className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
          </button>
        </div>
      </div>

    </div>
    );
  }

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-white/10 lg:block">
        <div className="sticky top-0 h-screen w-full min-w-0">{renderBody(workspaceRefDesktop, userMenuRefDesktop)}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" aria-label="Close navigation menu" className="absolute inset-0 bg-zinc-950/70" onClick={onCloseMobile} />
          <div className="relative z-10 h-full w-72 max-w-[85vw] shadow-2xl shadow-black/50">{renderBody(workspaceRefMobile, userMenuRefMobile)}</div>
        </div>
      )}

      {/* Rendered once at this outer level (not inside `renderBody`) so it never duplicates
         itself — `renderBody` mounts twice (desktop rail + mobile drawer) but this dialog must
         not. */}
      {signedOut && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button type="button" aria-label="Dismiss" className="absolute inset-0 bg-zinc-950/70" onClick={() => setSignedOut(false)} />
          <div role="dialog" aria-modal="true" aria-labelledby="signout-title" className="relative z-10 w-full max-w-sm rounded-lg border border-white/10 bg-zinc-900 p-5 shadow-2xl shadow-black/50">
            <h2 id="signout-title" className={cx("mb-2 text-base font-bold", TEXT_PRIMARY)}>
              Signed out
            </h2>
            <p className={cx("mb-4 text-sm font-normal", TEXT_AUX)}>
              This is a demo workspace, so nothing was actually ended — pathlight.app would sign Rhea Kapoor out and return to the login
              screen here.
            </p>
            <button
              type="button"
              onClick={() => setSignedOut(false)}
              className={cx("flex h-11 w-full items-center justify-center rounded-md bg-amber-400 text-sm font-bold text-zinc-950 hover:bg-amber-300", FOCUS)}
            >
              Back to workspace
            </button>
          </div>
        </div>
      )}
    </>
  );
}
