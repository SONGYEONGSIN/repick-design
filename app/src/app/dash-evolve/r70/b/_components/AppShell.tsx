"use client";

import { useState, type ReactNode } from "react";
import {
  Cloud,
  LayoutGrid,
  Layers,
  Wallet,
  AlertTriangle,
  Settings,
  Search,
  Bell,
  Download,
  Menu,
  X,
} from "lucide-react";
import { groupBy, formatPct } from "../data";

const NAV_ITEMS = [
  { label: "Overview", icon: LayoutGrid, active: true },
  { label: "Allocations", icon: Layers, active: false },
  { label: "Budgets", icon: Wallet, active: false },
  { label: "Anomalies", icon: AlertTriangle, active: false },
  { label: "Settings", icon: Settings, active: false },
];

// Built from the same aggregates the rest of the page reads — never a hand-typed number that
// could drift from the dataset. No clock involved, so this is identical on every render.
const TEAM_GROUPS = groupBy("team", null);
const NOTIFICATIONS = [
  ...TEAM_GROUPS.filter((g) => g.status === "over").map((g) => ({
    id: `over-${g.id}`,
    text: `${g.label} is ${formatPct((g.usage - 1) * 100)} over its monthly budget.`,
  })),
  ...[...TEAM_GROUPS]
    .sort((a, b) => b.deltaPct - a.deltaPct)
    .slice(0, 1)
    .map((g) => ({
      id: `rise-${g.id}`,
      text: `${g.label} spend rose ${formatPct(g.deltaPct)} month over month.`,
    })),
  ...[...TEAM_GROUPS]
    .sort((a, b) => a.deltaPct - b.deltaPct)
    .slice(0, 1)
    .map((g) => ({
      id: `fall-${g.id}`,
      text: `${g.label} is tracking ${formatPct(Math.abs(g.deltaPct))} lower than last month.`,
    })),
];

export function AppShell({
  children,
  onOpenPalette,
  onExport,
}: {
  children: ReactNode;
  onOpenPalette: () => void;
  onExport: () => void;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [headerMenuOpen, setHeaderMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const sidebarContent = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 items-center gap-2 px-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700">
          <Cloud className="h-[18px] w-[18px] text-white" aria-hidden="true" />
        </div>
        <span
          className="text-[17px] font-semibold text-zinc-900"
          style={{ fontFamily: "var(--font-display-grotesk)" }}
        >
          Cumulus
        </span>
      </div>

      <nav className="mt-4 flex-1 space-y-0.5 px-3">
        <p className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
          Cloud cost
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          if (item.active) {
            return (
              <button
                key={item.label}
                type="button"
                aria-current="page"
                onClick={() => {
                  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                  window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
                }}
                className="flex w-full items-center gap-2.5 rounded-lg bg-emerald-50 px-2.5 py-2 text-sm font-medium text-emerald-800 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                <Icon className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                {item.label}
              </button>
            );
          }
          // Not wired to a destination in this single-route prototype — rendered as a plain,
          // non-interactive row (not a <button>, no hover affordance) rather than a clickable-
          // looking control that would do nothing.
          return (
            <div
              key={item.label}
              aria-disabled="true"
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-zinc-500"
            >
              <Icon className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
              <span className="flex-1">{item.label}</span>
              <span className="rounded border border-zinc-200 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-zinc-500">
                Soon
              </span>
            </div>
          );
        })}
      </nav>

      <div className="relative border-t border-zinc-100 p-3">
        <button
          type="button"
          onClick={() => setUserMenuOpen((v) => !v)}
          aria-expanded={userMenuOpen}
          aria-haspopup="menu"
          className="flex h-[44px] w-full items-center gap-2.5 rounded-lg px-2 transition-colors hover:bg-zinc-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-zinc-200 text-xs font-semibold text-zinc-600">
            NR
          </div>
          <div className="min-w-0 flex-1 text-left">
            <p className="truncate text-sm font-medium text-zinc-900">Nadia Reyes</p>
            <p className="truncate text-xs text-zinc-500">Platform FinOps</p>
          </div>
        </button>
        {userMenuOpen ? (
          <ul role="menu" className="absolute bottom-[60px] left-3 right-3 z-30 rounded-lg border border-zinc-200 bg-white py-1 shadow-md">
            <li role="none">
              <button role="menuitem" type="button" className="block w-full px-3 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-50 focus-visible:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-700">
                Account settings
              </button>
            </li>
            <li role="none">
              <button role="menuitem" type="button" className="block w-full px-3 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-50 focus-visible:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-700">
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
      <a
        href="#main-content"
        className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-50 focus-visible:rounded-lg focus-visible:bg-zinc-900 focus-visible:px-4 focus-visible:py-2 focus-visible:text-sm focus-visible:font-medium focus-visible:text-white"
      >
        Skip to main content
      </a>

      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r border-zinc-200 lg:block">
        {sidebarContent}
      </aside>

      {drawerOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-zinc-900/40" onClick={() => setDrawerOpen(false)} aria-hidden="true" />
          <div className="absolute inset-y-0 left-0 w-64 shadow-xl">
            <div className="flex h-16 items-center justify-end px-3">
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation"
                className="flex h-[44px] w-[44px] items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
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
            className="flex h-[44px] w-[44px] flex-shrink-0 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 lg:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onOpenPalette}
            className="flex h-[44px] min-w-0 max-w-sm flex-1 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-500 transition-colors hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            <Search className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
            <span className="min-w-0 truncate">Search views, cost centers…</span>
            <kbd className="ml-auto hidden flex-shrink-0 items-center gap-0.5 rounded border border-zinc-300 bg-white px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 sm:flex">
              ⌘K
            </kbd>
          </button>

          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={onExport}
              className="flex h-[44px] items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 text-sm font-medium text-white transition-colors hover:bg-emerald-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">Export CSV</span>
            </button>
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                aria-haspopup="true"
                aria-expanded={notifOpen}
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setHeaderMenuOpen(false);
                }}
                className="relative flex h-[44px] w-[44px] flex-shrink-0 items-center justify-center rounded-lg text-zinc-600 transition-colors hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
                {NOTIFICATIONS.length > 0 ? (
                  <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-amber-500" aria-hidden="true" />
                ) : null}
              </button>
              {notifOpen ? (
                <div
                  role="group"
                  aria-label="Notifications"
                  className="absolute right-0 top-[52px] z-30 max-h-72 w-72 overflow-y-auto rounded-lg border border-zinc-200 bg-white py-1.5 shadow-md"
                >
                  <ul>
                    {NOTIFICATIONS.map((n) => (
                      <li key={n.id} className="border-b border-zinc-100 px-3.5 py-2.5 text-sm text-zinc-700 last:border-0">
                        {n.text}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
            <div className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={headerMenuOpen}
                onClick={() => {
                  setHeaderMenuOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex h-[44px] w-[44px] flex-shrink-0 items-center justify-center rounded-full bg-zinc-200 text-xs font-semibold text-zinc-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
              >
                NR
                <span className="sr-only"> — Account menu</span>
              </button>
              {headerMenuOpen ? (
                <ul role="menu" aria-label="Account" className="absolute right-0 top-[52px] z-30 w-44 rounded-lg border border-zinc-200 bg-white py-1 shadow-md">
                  <li role="none">
                    <button role="menuitem" type="button" className="block w-full px-3 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-50 focus-visible:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-700">
                      Account settings
                    </button>
                  </li>
                  <li role="none">
                    <button role="menuitem" type="button" className="block w-full px-3 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-50 focus-visible:bg-emerald-50 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-700">
                      Sign out
                    </button>
                  </li>
                </ul>
              ) : null}
            </div>
          </div>
        </header>

        <main id="main-content" className="px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
