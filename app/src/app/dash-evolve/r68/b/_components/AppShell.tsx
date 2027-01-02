"use client";

import { useState, type ReactNode } from "react";
import {
  Activity,
  Workflow,
  Plug,
  Settings,
  Search,
  Bell,
  Plus,
  Menu,
  X,
  ChevronsUpDown,
  Check,
  Radio,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Live feed", icon: Activity, active: true },
  { label: "Workflows", icon: Workflow, active: false },
  { label: "Integrations", icon: Plug, active: false },
  { label: "Settings", icon: Settings, active: false },
];

const WORKSPACES = ["Northwind Logistics", "Acme Supply Co.", "Brightline Retail"];

export function AppShell({
  children,
  onOpenPalette,
}: {
  children: ReactNode;
  onOpenPalette: () => void;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [activeWorkspace, setActiveWorkspace] = useState(WORKSPACES[0]);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 items-center gap-2 px-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
          <Radio className="h-[18px] w-[18px] text-white" aria-hidden="true" />
        </div>
        <span className="text-[15px] font-semibold text-zinc-900" style={{ fontFamily: "var(--font-display-wide)" }}>
          Relay
        </span>
      </div>

      <div className="relative px-3">
        <button
          type="button"
          onClick={() => setWorkspaceMenuOpen((v) => !v)}
          aria-expanded={workspaceMenuOpen}
          aria-haspopup="listbox"
          className="flex h-[44px] w-full items-center justify-between rounded-lg border border-zinc-200 px-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <span className="truncate">{activeWorkspace}</span>
          <ChevronsUpDown className="h-3.5 w-3.5 flex-shrink-0 text-zinc-400" aria-hidden="true" />
        </button>
        {workspaceMenuOpen ? (
          <ul
            role="listbox"
            className="absolute left-3 right-3 top-[48px] z-30 rounded-lg border border-zinc-200 bg-white py-1 shadow-md"
          >
            {WORKSPACES.map((ws) => (
              <li key={ws}>
                <button
                  type="button"
                  role="option"
                  aria-selected={ws === activeWorkspace}
                  onClick={() => {
                    setActiveWorkspace(ws);
                    setWorkspaceMenuOpen(false);
                  }}
                  className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-50 focus-visible:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600"
                >
                  <span className="truncate">{ws}</span>
                  {ws === activeWorkspace ? (
                    <Check className="h-3.5 w-3.5 flex-shrink-0 text-blue-600" aria-hidden="true" />
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <nav className="mt-4 flex-1 space-y-0.5 px-3">
        <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
          Operations
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              aria-current={item.active ? "page" : undefined}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                item.active
                  ? "bg-blue-50 text-blue-700"
                  : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
              }`}
            >
              <Icon className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="relative border-t border-zinc-100 p-3">
        <button
          type="button"
          onClick={() => setUserMenuOpen((v) => !v)}
          aria-expanded={userMenuOpen}
          className="flex h-[44px] w-full items-center gap-2.5 rounded-lg px-2 transition-colors hover:bg-zinc-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-zinc-200 text-xs font-semibold text-zinc-600">
            JK
          </div>
          <div className="min-w-0 flex-1 text-left">
            <p className="truncate text-sm font-medium text-zinc-900">Jordan Kim</p>
            <p className="truncate text-xs text-zinc-500">Ops lead</p>
          </div>
        </button>
        {userMenuOpen ? (
          <ul className="absolute bottom-[60px] left-3 right-3 z-30 rounded-lg border border-zinc-200 bg-white py-1 shadow-md">
            <li>
              <button type="button" className="block w-full px-3 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-50 focus-visible:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600">
                Account settings
              </button>
            </li>
            <li>
              <button type="button" className="block w-full px-3 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-50 focus-visible:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-600">
                Sign out
              </button>
            </li>
          </ul>
        ) : null}
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-zinc-50">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-zinc-200 lg:block">
        {sidebarContent}
      </aside>

      {drawerOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-zinc-900/40"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute inset-y-0 left-0 w-64 shadow-xl">
            <div className="flex h-16 items-center justify-end px-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation"
                className="flex h-[44px] w-[44px] items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="-mt-16">{sidebarContent}</div>
          </div>
        </div>
      ) : null}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-10 flex h-16 items-center gap-3 border-b border-zinc-200 bg-white px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation"
            className="flex h-[44px] w-[44px] flex-shrink-0 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onOpenPalette}
            className="flex h-[44px] max-w-sm flex-1 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-500 transition-colors hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            <Search className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
            <span className="truncate">Search runs, workflows…</span>
            <kbd className="ml-auto hidden flex-shrink-0 items-center gap-0.5 rounded border border-zinc-300 bg-white px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 sm:flex">
              ⌘K
            </kbd>
          </button>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              className="hidden h-[44px] items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 text-sm font-medium text-white transition-colors hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:flex"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              New workflow
            </button>
            <button
              type="button"
              aria-label="Notifications"
              className="relative flex h-[44px] w-[44px] flex-shrink-0 items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
              <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-red-500" aria-hidden="true" />
            </button>
            <button
              type="button"
              className="flex h-[44px] w-[44px] flex-shrink-0 items-center justify-center rounded-full bg-zinc-200 text-xs font-semibold text-zinc-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              JK
              <span className="sr-only">Account menu</span>
            </button>
          </div>
        </header>

        <main className="px-4 py-6 sm:px-6">{children}</main>
      </div>
    </div>
  );
}
