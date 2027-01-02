"use client";

import { useState, useCallback } from "react";
import {
  Boxes,
  LayoutDashboard,
  Building2,
  PackageSearch,
  FileText,
  BarChart3,
  ChevronsUpDown,
  LogOut,
  Settings,
  X,
} from "lucide-react";
import { useDismiss } from "./hooks";
import { InitialMark } from "./ui";

const NAV_ITEMS = [
  { label: "Overview", icon: LayoutDashboard, active: false },
  { label: "Vendors", icon: Building2, active: true },
  { label: "Shipments", icon: PackageSearch, active: false },
  { label: "Contracts", icon: FileText, active: false },
  { label: "Reports", icon: BarChart3, active: false },
];

const WORKSPACES = ["repick Sourcing", "repick EU Sourcing", "Demo workspace"];

function SidebarBody({ onClose }: { onClose?: () => void }) {
  const [workspace, setWorkspace] = useState(WORKSPACES[0]);
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const closeSwitcher = useCallback(() => setSwitcherOpen(false), []);
  const switcherRef = useDismiss<HTMLDivElement>(switcherOpen, closeSwitcher);

  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const closeUserMenu = useCallback(() => setUserMenuOpen(false), []);
  const userMenuRef = useDismiss<HTMLDivElement>(userMenuOpen, closeUserMenu);

  return (
    <div className="flex h-full w-64 shrink-0 flex-col border-r border-white/10 bg-zinc-950">
      <div className="flex h-16 items-center gap-2 border-b border-white/10 px-4">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500 text-white">
          <Boxes className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="flex-1 text-sm font-semibold tracking-tight text-zinc-50">Baleworks</span>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/5 hover:text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 md:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div ref={switcherRef} className="relative border-b border-white/10 p-3">
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={switcherOpen}
          onClick={() => setSwitcherOpen((open) => !open)}
          className="flex w-full items-center justify-between rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-left text-xs text-zinc-300 transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
        >
          <span className="truncate font-medium text-zinc-100">{workspace}</span>
          <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
        </button>
        {switcherOpen ? (
          <div
            role="listbox"
            aria-label="Switch workspace"
            className="absolute left-3 right-3 top-full z-20 mt-1 overflow-hidden rounded-lg border border-white/10 bg-zinc-900 shadow-lg shadow-black/40"
          >
            {WORKSPACES.map((option) => (
              <button
                key={option}
                type="button"
                role="option"
                aria-selected={option === workspace}
                onClick={() => {
                  setWorkspace(option);
                  setSwitcherOpen(false);
                }}
                className={`block w-full px-3 py-2 text-left text-xs transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-400 ${
                  option === workspace ? "bg-indigo-500/10 text-indigo-300" : "text-zinc-300 hover:bg-white/5"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <nav aria-label="Primary" className="flex-1 space-y-1 p-3">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              aria-current={item.active ? "page" : undefined}
              className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400 ${
                item.active ? "bg-indigo-500/10 text-indigo-300" : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div ref={userMenuRef} className="relative border-t border-white/10 p-3">
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={userMenuOpen}
          onClick={() => setUserMenuOpen((open) => !open)}
          className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
        >
          <InitialMark name="Hana Cho" text="HC" tone="accent" className="h-8 w-8 text-xs" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-zinc-100">Hana Cho</span>
            <span className="block truncate text-xs text-zinc-400">Sourcing Ops</span>
          </span>
          <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
        </button>
        {userMenuOpen ? (
          <div
            role="menu"
            aria-label="Account menu"
            className="absolute bottom-full left-3 right-3 z-20 mb-1 overflow-hidden rounded-lg border border-white/10 bg-zinc-900 shadow-lg shadow-black/40"
          >
            <button
              type="button"
              role="menuitem"
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-zinc-300 transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-400"
            >
              <Settings className="h-3.5 w-3.5" aria-hidden="true" />
              Settings
            </button>
            <button
              type="button"
              role="menuitem"
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs text-zinc-300 transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-400"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sign out
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function Sidebar() {
  return (
    <div className="hidden md:flex">
      <SidebarBody />
    </div>
  );
}

export function SidebarDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useDismiss<HTMLDivElement>(open, onClose);
  return (
    <div
      className={`fixed inset-0 z-40 md:hidden ${open ? "pointer-events-auto" : "pointer-events-none"}`}
      inert={!open}
    >
      <div
        className={`absolute inset-0 bg-black/60 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
      />
      <div
        ref={ref}
        className={`absolute inset-y-0 left-0 flex max-w-[85vw] transition-transform duration-200 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <SidebarBody onClose={onClose} />
      </div>
    </div>
  );
}
