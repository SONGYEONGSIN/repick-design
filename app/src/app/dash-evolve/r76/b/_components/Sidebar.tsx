"use client";

import { useRef, useState } from "react";
import {
  Building2,
  ChevronsUpDown,
  GitCompare,
  LayoutDashboard,
  LogOut,
  Settings,
  Table2,
} from "lucide-react";
import type { Workspace } from "../data";
import { FOCUS_RING } from "../lib/focus";
import { DISPLAY_STYLE } from "../lib/style";
import { Popover, PopoverItem } from "./ui/Popover";

export interface NavItem {
  id: string;
  label: string;
  targetId: string;
  icon: typeof LayoutDashboard;
}

export const NAV_ITEMS: NavItem[] = [
  { id: "overview", label: "Overview", targetId: "section-overview", icon: LayoutDashboard },
  { id: "comparison", label: "Comparisons", targetId: "section-comparison", icon: GitCompare },
  { id: "vendors", label: "Vendor directory", targetId: "section-vendors", icon: Building2 },
  { id: "table", label: "Benchmark table", targetId: "section-table", icon: Table2 },
];

export function Sidebar({
  activeNavId,
  onNavigate,
  workspaces,
  activeWorkspaceId,
  onWorkspaceChange,
  drawerOpen,
  onCloseDrawer,
  onSignOut,
  onOpenSettings,
}: {
  activeNavId: string;
  onNavigate: (item: NavItem) => void;
  workspaces: Workspace[];
  activeWorkspaceId: string;
  onWorkspaceChange: (id: string) => void;
  drawerOpen: boolean;
  onCloseDrawer: () => void;
  onSignOut: () => void;
  onOpenSettings: () => void;
}) {
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const switcherRef = useRef<HTMLButtonElement | null>(null);
  const activeWorkspace = workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0];

  return (
    <>
      {drawerOpen ? (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={onCloseDrawer}
          aria-hidden="true"
        />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 shrink-0 flex-row border-r border-white/10 bg-zinc-950 transition-transform duration-200 motion-reduce:transition-none lg:static lg:translate-x-0 ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex w-full min-w-0 flex-col gap-6 p-4">
          <div className="relative">
            <button
              ref={switcherRef}
              type="button"
              onClick={() => setSwitcherOpen((v) => !v)}
              aria-haspopup="menu"
              aria-expanded={switcherOpen}
              className={`${FOCUS_RING} flex h-11 w-full min-w-0 items-center gap-2 rounded-lg border border-white/10 bg-zinc-900 px-2.5`}
            >
              <span
                style={DISPLAY_STYLE}
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-violet-400/15 text-sm font-bold text-violet-300"
                aria-hidden="true"
              >
                V
              </span>
              <span className="flex min-w-0 flex-1 flex-col items-start text-left">
                <span style={DISPLAY_STYLE} className="truncate text-sm font-bold text-zinc-50">
                  Vantage
                </span>
                <span className="w-full truncate text-xs font-normal text-zinc-400">
                  {activeWorkspace?.name}
                </span>
              </span>
              <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
            </button>
            <Popover
              open={switcherOpen}
              onClose={() => setSwitcherOpen(false)}
              anchorRef={switcherRef}
              label="Switch workspace"
              align="start"
            >
              {workspaces.map((workspace) => (
                <PopoverItem
                  key={workspace.id}
                  onClick={() => {
                    onWorkspaceChange(workspace.id);
                    setSwitcherOpen(false);
                  }}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-violet-400/10 text-[11px] font-bold text-violet-300">
                    {workspace.initial}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{workspace.name}</span>
                  {workspace.id === activeWorkspaceId ? (
                    <span className="text-xs font-medium text-violet-300">Active</span>
                  ) : null}
                </PopoverItem>
              ))}
            </Popover>
          </div>

          <nav aria-label="Primary" className="flex min-w-0 flex-1 flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = item.id === activeNavId;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item)}
                  aria-current={active ? "page" : undefined}
                  className={`${FOCUS_RING} flex h-10 min-w-0 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium motion-safe:transition-colors motion-safe:duration-150 ${
                    active
                      ? "bg-violet-400/15 text-violet-200"
                      : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={onOpenSettings}
              className={`${FOCUS_RING} mt-1 flex h-10 min-w-0 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium text-zinc-400 motion-safe:transition-colors motion-safe:duration-150 hover:bg-white/5 hover:text-zinc-100`}
            >
              <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">Settings</span>
            </button>
          </nav>

          <div className="flex min-w-0 items-center gap-2.5 rounded-lg border border-white/10 bg-zinc-900 p-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-400/15 text-xs font-bold text-violet-300">
              AK
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-zinc-100">Avery Kim</span>
              <span className="block truncate text-xs font-normal text-zinc-400">Procurement lead</span>
            </span>
            <button
              type="button"
              onClick={onSignOut}
              aria-label="Sign out"
              className={`${FOCUS_RING} flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-zinc-400 hover:bg-white/5 hover:text-zinc-100`}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
