"use client";

import {
  Atom,
  BarChart3,
  Building2,
  ChevronsUpDown,
  CreditCard,
  FolderKanban,
  LayoutGrid,
  LifeBuoy,
  LogOut,
  Plug,
  Receipt,
  Users,
  Workflow,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { WorkspaceData } from "./data";
import { FOCUS_RING } from "./ui";

export type ModuleId =
  | "home"
  | "payments"
  | "team"
  | "projects"
  | "reports"
  | "integrations"
  | "automations"
  | "support"
  | "billing";

export const NAV_ITEMS: { id: ModuleId; label: string; icon: typeof Users }[] =
  [
    { id: "home", label: "Home", icon: LayoutGrid },
    { id: "payments", label: "Payments", icon: CreditCard },
    { id: "team", label: "Team", icon: Users },
    { id: "projects", label: "Projects", icon: FolderKanban },
    { id: "reports", label: "Reports", icon: BarChart3 },
    { id: "integrations", label: "Integrations", icon: Plug },
    { id: "automations", label: "Automations", icon: Workflow },
    { id: "support", label: "Support", icon: LifeBuoy },
    { id: "billing", label: "Billing", icon: Receipt },
  ];

function getDesktopQuerySnapshot(): boolean {
  return window.matchMedia("(min-width: 1024px)").matches;
}

function subscribeDesktopQuery(onChange: () => void): () => void {
  const mql = window.matchMedia("(min-width: 1024px)");
  mql.addEventListener("change", onChange);
  return () => mql.removeEventListener("change", onChange);
}

export function Sidebar({
  workspaces,
  activeWorkspaceId,
  onSwitchWorkspace,
  activeModule,
  onNavigate,
  mobileOpen,
  onCloseMobile,
}: {
  workspaces: WorkspaceData[];
  activeWorkspaceId: string;
  onSwitchWorkspace: (id: string) => void;
  activeModule: ModuleId;
  onNavigate: (id: ModuleId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}) {
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const switcherRef = useRef<HTMLDivElement>(null);
  const activeWorkspace =
    workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0];

  // Tracks the `lg` breakpoint so the single, always-mounted sidebar can be made `inert` while
  // off-canvas below `lg` — a plain CSS transform only moves it visually; without `inert` its nav
  // buttons would still be reachable by Tab while sitting off-screen. `useSyncExternalStore` reads
  // the media query synchronously instead of mirroring it into state from an effect.
  const isDesktop = useSyncExternalStore(
    subscribeDesktopQuery,
    getDesktopQuerySnapshot,
    () => false,
  );

  useEffect(() => {
    if (!switcherOpen) return;
    function onDocClick(e: MouseEvent) {
      if (
        switcherRef.current &&
        !switcherRef.current.contains(e.target as Node)
      ) {
        setSwitcherOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setSwitcherOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [switcherOpen]);

  const content = (
    <div className="flex h-full w-64 shrink-0 flex-col border-r border-zinc-200 bg-white">
      <div className="flex h-16 items-center justify-between gap-2 border-b border-zinc-200 px-4">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-600 text-white">
            <Atom className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <span className="text-[15px] font-bold tracking-tight text-zinc-900">
            Nucleus
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className={`inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 lg:hidden ${FOCUS_RING}`}
          aria-label="Close navigation"
        >
          <X className="h-4.5 w-4.5" aria-hidden="true" />
        </button>
      </div>

      <div ref={switcherRef} className="relative border-b border-zinc-200 p-3">
        <button
          type="button"
          onClick={() => setSwitcherOpen((v) => !v)}
          aria-haspopup="listbox"
          aria-expanded={switcherOpen}
          className={`flex w-full items-center gap-2.5 rounded-lg border border-zinc-200 px-2.5 py-2 text-left transition-colors duration-150 hover:bg-zinc-50 ${FOCUS_RING}`}
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-zinc-100 text-zinc-600">
            <Building2 className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-zinc-900">
              {activeWorkspace.name}
            </span>
            <span className="block truncate text-xs text-zinc-500">
              {activeWorkspace.plan} plan
            </span>
          </span>
          <ChevronsUpDown
            className="h-4 w-4 shrink-0 text-zinc-400"
            aria-hidden="true"
          />
        </button>
        {switcherOpen && (
          <div
            role="listbox"
            aria-label="Switch workspace"
            className="absolute left-3 right-3 top-[calc(100%-4px)] z-20 overflow-hidden rounded-lg border border-zinc-200 bg-white py-1 shadow-lg"
          >
            {workspaces.map((ws) => (
              <button
                key={ws.id}
                type="button"
                role="option"
                aria-selected={ws.id === activeWorkspaceId}
                onClick={() => {
                  onSwitchWorkspace(ws.id);
                  setSwitcherOpen(false);
                }}
                className={`flex w-full items-center gap-2.5 px-3 py-2 text-left text-sm transition-colors duration-150 hover:bg-zinc-50 ${FOCUS_RING}`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-zinc-100 text-zinc-600">
                  <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1 truncate font-semibold text-zinc-900">
                  {ws.name}
                </span>
                {ws.id === activeWorkspaceId && (
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-sky-600"
                    aria-hidden="true"
                  />
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      <nav aria-label="Primary" className="flex-1 overflow-y-auto px-3 py-3">
        <ul className="flex flex-col gap-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeModule;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition-colors duration-150 ${FOCUS_RING} ${
                    active
                      ? "bg-sky-50 text-sky-800"
                      : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                  }`}
                >
                  <Icon className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-zinc-200 p-3">
        <div className="flex items-center gap-2.5 rounded-lg px-2 py-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-xs font-bold text-zinc-700">
            EC
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-zinc-900">
              Elena Cruz
            </span>
            <span className="block truncate text-xs text-zinc-500">
              elena@{activeWorkspace.domain}
            </span>
          </span>
          <button
            type="button"
            aria-label="Sign out"
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 ${FOCUS_RING}`}
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Backdrop only exists below `lg`, and only once `mobileOpen` — never double-mounted with the
          sidebar itself, which is rendered exactly once below regardless of breakpoint. */}
      {mobileOpen && (
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close navigation overlay"
          onClick={onCloseMobile}
          className="fixed inset-0 z-30 bg-zinc-900/40 lg:hidden"
        />
      )}
      <div
        inert={!isDesktop && !mobileOpen}
        className={`fixed inset-y-0 left-0 z-40 transform transition-transform duration-200 ease-out motion-reduce:transition-none lg:static lg:translate-x-0 lg:transition-none ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {content}
      </div>
    </>
  );
}
