"use client";

import { useState } from "react";
import {
  BookOpenCheck,
  Building2,
  Check,
  ChevronsUpDown,
  ClipboardList,
  Compass,
  Gauge,
  LogOut,
  Settings,
} from "lucide-react";
import { FOCUS_RING } from "./ui";

const NAV_ITEMS = [
  { key: "reviews", label: "Account reviews", icon: Gauge, active: true },
  { key: "accounts", label: "All accounts", icon: Building2, active: false },
  { key: "playbooks", label: "Playbooks", icon: ClipboardList, active: false },
  { key: "library", label: "Review library", icon: BookOpenCheck, active: false },
] as const;

const WORKSPACES = ["Acme Customer Success", "Acme EMEA Success"] as const;

export function AppSidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [workspace, setWorkspace] = useState<(typeof WORKSPACES)[number]>(WORKSPACES[0]);

  return (
    <div className="flex h-full w-full min-w-0 flex-col">
      <div className="flex items-center gap-2 px-4 pt-5 pb-4">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-700 text-white">
          <Compass className="h-[18px] w-[18px]" aria-hidden="true" />
        </span>
        <span
          className="truncate text-lg font-bold tracking-tight text-zinc-900"
          style={{ fontFamily: "var(--font-display-grotesk)" }}
        >
          Northlight
        </span>
      </div>

      <div className="relative px-3 pb-3">
        <button
          type="button"
          aria-expanded={workspaceOpen}
          aria-haspopup="listbox"
          onClick={() => setWorkspaceOpen((v) => !v)}
          className={`flex w-full min-w-0 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-left transition-colors hover:bg-zinc-50 ${FOCUS_RING}`}
        >
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-zinc-100 text-[11px] font-bold text-zinc-700">
            {workspace[0]}
          </span>
          <span className="min-w-0 flex-1 truncate text-sm font-medium text-zinc-800">{workspace}</span>
          <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
        </button>

        {workspaceOpen && (
          <div
            role="listbox"
            aria-label="Switch workspace"
            className="absolute left-3 right-3 top-full z-20 mt-1 overflow-hidden rounded-lg border border-zinc-200 bg-white py-1 shadow-sm"
          >
            {WORKSPACES.map((w) => (
              <button
                key={w}
                type="button"
                role="option"
                aria-selected={w === workspace}
                onClick={() => {
                  setWorkspace(w);
                  setWorkspaceOpen(false);
                }}
                className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
              >
                <span className="w-4 shrink-0">{w === workspace && <Check className="h-3.5 w-3.5 text-violet-700" aria-hidden="true" />}</span>
                <span className="min-w-0 flex-1 truncate">{w}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <nav className="flex-1 min-w-0 space-y-0.5 px-3" aria-label="Primary">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.key}
              href="#"
              aria-current={item.active ? "page" : undefined}
              onClick={(e) => {
                e.preventDefault();
                onNavigate?.();
              }}
              className={`flex min-w-0 items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors ${FOCUS_RING} ${
                item.active ? "border border-violet-700 bg-white font-medium text-violet-700" : "border border-transparent font-medium text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
            </a>
          );
        })}
      </nav>

      <div className="border-t border-zinc-200 px-3 py-3">
        <div className="flex min-w-0 items-center gap-2.5 rounded-lg px-2 py-1.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-100 text-[11px] font-bold text-zinc-700">
            JT
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium text-zinc-800">Jordan Tran</span>
            <span className="block truncate text-xs text-zinc-500">CS Operations</span>
          </span>
          <button type="button" aria-label="Settings" className={`shrink-0 rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 ${FOCUS_RING}`}>
            <Settings className="h-4 w-4" aria-hidden="true" />
          </button>
          <button type="button" aria-label="Log out" className={`shrink-0 rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 ${FOCUS_RING}`}>
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
