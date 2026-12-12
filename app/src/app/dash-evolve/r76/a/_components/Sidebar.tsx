"use client";

import { useState } from "react";
import {
  Search,
  BellRing,
  LayoutDashboard,
  Database,
  Settings,
  SquareTerminal,
  Building2,
  ChevronDown,
  ChevronsUpDown,
  X,
} from "lucide-react";

export type NavKey = "explore" | "alerts" | "dashboards" | "sources" | "settings";

const NAV_ITEMS: { key: NavKey; label: string; icon: typeof Search }[] = [
  { key: "explore", label: "Explore", icon: Search },
  { key: "alerts", label: "Alerts", icon: BellRing },
  { key: "dashboards", label: "Dashboards", icon: LayoutDashboard },
  { key: "sources", label: "Sources", icon: Database },
  { key: "settings", label: "Settings", icon: Settings },
];

const WORKSPACES = ["Production", "Staging", "Development"];

export function Sidebar({
  active,
  onNavigate,
  workspace,
  onWorkspaceChange,
  mobileOpen,
  onCloseMobile,
  onProfile,
  onWorkspaceSettings,
  onSignOut,
}: {
  active: NavKey;
  onNavigate: (key: NavKey) => void;
  workspace: string;
  onWorkspaceChange: (w: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onProfile: () => void;
  onWorkspaceSettings: () => void;
  onSignOut: () => void;
}) {
  const [wsMenuOpen, setWsMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={onCloseMobile}
          tabIndex={-1}
          className="fixed inset-0 z-40 bg-zinc-900/40 lg:hidden"
        />
      )}

      <aside
        onKeyDown={(e) => e.key === "Escape" && onCloseMobile()}
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-zinc-200 bg-white transition-transform duration-200 motion-reduce:transition-none lg:static lg:z-auto lg:w-64 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-16 items-center justify-between gap-2 border-b border-zinc-200 px-4">
            <div className="flex min-w-0 items-center gap-2">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
                <SquareTerminal className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <span
                style={{ fontFamily: "var(--font-display-wide)" }}
                className="truncate text-lg font-semibold text-zinc-900"
              >
                Tracebase
              </span>
            </div>
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={onCloseMobile}
              className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2 lg:hidden"
            >
              <X className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
          </div>

          <div
            className="relative border-b border-zinc-200 px-3 py-3"
            onKeyDown={(e) => e.key === "Escape" && setWsMenuOpen(false)}
          >
            <button
              type="button"
              onClick={() => setWsMenuOpen((v) => !v)}
              aria-expanded={wsMenuOpen}
              aria-haspopup="true"
              className="flex w-full items-center gap-2 rounded-lg border border-zinc-200 px-2.5 py-2 text-left hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
            >
              <Building2 className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-zinc-900">
                {workspace}
              </span>
              <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
            </button>
            {wsMenuOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close workspace menu"
                  onClick={() => setWsMenuOpen(false)}
                  className="fixed inset-0 z-40"
                  tabIndex={-1}
                />
                <div
                  role="menu"
                  aria-label="Switch workspace"
                  className="absolute left-3 right-3 top-full z-50 mt-1 rounded-lg border border-zinc-200 bg-white p-1.5 shadow-lg"
                >
                  {WORKSPACES.map((w) => (
                    <button
                      key={w}
                      type="button"
                      role="menuitemradio"
                      aria-checked={w === workspace}
                      onClick={() => {
                        onWorkspaceChange(w);
                        setWsMenuOpen(false);
                      }}
                      className="block w-full truncate rounded-md px-2.5 py-2 text-left text-sm font-normal text-zinc-700 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <nav aria-label="Primary" className="flex-1 overflow-y-auto px-3 py-3">
            <ul className="flex flex-col gap-0.5">
              {NAV_ITEMS.map(({ key, label, icon: Icon }) => {
                const isActive = key === active;
                return (
                  <li key={key}>
                    <button
                      type="button"
                      onClick={() => onNavigate(key)}
                      aria-current={isActive ? "page" : undefined}
                      className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2 ${
                        isActive
                          ? "bg-blue-50 text-blue-700"
                          : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="min-w-0 flex-1 truncate">{label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div
            className="relative border-t border-zinc-200 px-3 py-3"
            onKeyDown={(e) => e.key === "Escape" && setUserMenuOpen(false)}
          >
            <button
              type="button"
              onClick={() => setUserMenuOpen((v) => !v)}
              aria-expanded={userMenuOpen}
              aria-haspopup="true"
              className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-xs font-medium text-zinc-700">
                JK
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-zinc-900">Jordan Kim</span>
                <span className="block truncate text-xs font-normal text-zinc-500">
                  SRE &middot; on-call
                </span>
              </span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
            </button>
            {userMenuOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close account menu"
                  onClick={() => setUserMenuOpen(false)}
                  className="fixed inset-0 z-40"
                  tabIndex={-1}
                />
                <div
                  role="menu"
                  aria-label="Account"
                  className="absolute bottom-full left-3 right-3 z-50 mb-1 rounded-lg border border-zinc-200 bg-white p-1.5 shadow-lg"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onProfile();
                      setUserMenuOpen(false);
                    }}
                    className="block w-full rounded-md px-2.5 py-2 text-left text-sm font-normal text-zinc-700 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
                  >
                    Profile
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onWorkspaceSettings();
                      setUserMenuOpen(false);
                    }}
                    className="block w-full rounded-md px-2.5 py-2 text-left text-sm font-normal text-zinc-700 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
                  >
                    Workspace settings
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onSignOut();
                      setUserMenuOpen(false);
                    }}
                    className="block w-full rounded-md px-2.5 py-2 text-left text-sm font-normal text-red-600 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
                  >
                    Sign out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
