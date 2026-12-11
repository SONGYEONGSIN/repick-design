"use client";

import { useState } from "react";
import {
  Check,
  ChevronsUpDown,
  LayoutGrid,
  LineChart,
  Package,
  Settings,
  Truck,
  Users,
} from "lucide-react";
import { FOCUS_RING } from "./ui";

const NAV = [
  { label: "Load board", icon: LayoutGrid, active: true },
  { label: "Carriers", icon: Truck, active: false },
  { label: "Shippers", icon: Package, active: false },
  { label: "Performance", icon: LineChart, active: false },
  { label: "Team", icon: Users, active: false },
];

const WORKSPACES = ["Southwest Dispatch", "Gulf Coast Dispatch"];

export function Sidebar({ onNavigate }: { onNavigate: (label: string) => void }) {
  // Local to the sidebar only — switching workspaces never reaches the load board state.
  const [workspace, setWorkspace] = useState(WORKSPACES[0]);
  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false);

  return (
    <div className="relative flex h-full w-60 shrink-0 flex-col border-r border-zinc-200 bg-white">
      <div className="flex items-center gap-2 border-b border-zinc-200 px-4 py-4">
        <span className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-700 text-white">
          <Truck className="h-4 w-4" aria-hidden="true" />
        </span>
        <span
          className="text-[15px] font-semibold tracking-tight text-zinc-900"
          style={{ fontFamily: "var(--font-display-grotesk)" }}
        >
          Portline
        </span>
      </div>

      <div className="relative mx-3 mt-3">
        <button
          type="button"
          onClick={() => setWorkspaceMenuOpen((v) => !v)}
          aria-expanded={workspaceMenuOpen}
          className={`flex w-full items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-left hover:bg-zinc-100 ${FOCUS_RING}`}
        >
          <span className="min-w-0">
            <span className="block w-full truncate text-[12px] font-medium text-zinc-900">
              {workspace}
            </span>
            <span className="block w-full truncate text-[11px] font-normal text-zinc-600">
              Workspace
            </span>
          </span>
          <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-zinc-600" aria-hidden="true" />
        </button>
        {workspaceMenuOpen && (
          <div
            role="group"
            aria-label="Switch workspace"
            className="absolute left-0 right-0 z-30 mt-1 rounded-lg border border-zinc-200 bg-white p-1.5 shadow-lg"
          >
            {WORKSPACES.map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => {
                  setWorkspace(w);
                  setWorkspaceMenuOpen(false);
                }}
                className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[12px] font-normal text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
              >
                <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center">
                  {w === workspace && <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />}
                </span>
                {w}
              </button>
            ))}
          </div>
        )}
      </div>

      <nav className="mt-4 flex-1 px-2" aria-label="Primary">
        <ul className="flex flex-col gap-0.5">
          {NAV.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={() => onNavigate(item.label)}
                  aria-current={item.active ? "page" : undefined}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[13px] transition-colors motion-reduce:transition-none ${FOCUS_RING} ${
                    item.active
                      ? "bg-emerald-50 font-medium text-emerald-800"
                      : "font-normal text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {item.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-zinc-200 p-3">
        <button
          type="button"
          onClick={() => onNavigate("Settings")}
          className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left hover:bg-zinc-100 ${FOCUS_RING}`}
        >
          <span
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-200 text-[11px] font-semibold text-zinc-700"
            aria-hidden="true"
          >
            MK
          </span>
          <span className="min-w-0">
            <span className="block w-full truncate text-[12px] font-medium text-zinc-900">Mara Kessler</span>
            <span className="block w-full truncate text-[11px] font-normal text-zinc-600">
              Dispatch lead
            </span>
          </span>
          <Settings className="ml-auto h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
