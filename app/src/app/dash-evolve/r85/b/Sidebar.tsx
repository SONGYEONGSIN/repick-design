"use client";

import { ScrollText, History, FileText, ClipboardCheck, UserCog, Building2, Settings2, ChevronsUpDown, X } from "lucide-react";
import { ACTORS } from "./data";
import { Avatar, FOCUS_RING } from "./ui";

const NAV_ITEMS = [
  { id: "timeline", label: "Timeline", icon: History },
  { id: "policies", label: "Policies", icon: FileText },
  { id: "controls", label: "Controls", icon: ClipboardCheck },
  { id: "access-reviews", label: "Access Reviews", icon: UserCog },
  { id: "vendors", label: "Vendors", icon: Building2 },
];

const WORKSPACES = ["Acme Corp — SOC 2 Type II", "Acme Corp — ISO 27001"] as const;

const CURRENT_USER = ACTORS[2]; // Priya Nandakumar, Compliance Officer

function SidebarContent({ workspaceIndex, onCycleWorkspace }: { workspaceIndex: number; onCycleWorkspace: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center gap-2 px-4">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-zinc-900 text-white">
          <ScrollText className="h-4 w-4" aria-hidden="true" />
        </span>
        <span
          className="text-[17px] font-semibold tracking-tight text-zinc-900"
          style={{ fontFamily: "var(--font-display-grotesk)" }}
        >
          Provenance
        </span>
      </div>

      <button
        type="button"
        onClick={onCycleWorkspace}
        className={`mx-3 flex h-11 items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-left ${FOCUS_RING}`}
      >
        <span className="min-w-0 truncate text-xs font-medium text-zinc-700">{WORKSPACES[workspaceIndex]}</span>
        <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
      </button>

      <nav aria-label="Primary" className="mt-4 flex-1 overflow-y-auto px-3">
        <div className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active = item.id === "timeline";
            const Icon = item.icon;
            return (
              <a
                key={item.id}
                href={active ? "#main-content" : "#"}
                aria-current={active ? "page" : undefined}
                className={`flex h-10 items-center gap-2.5 rounded-lg px-3 text-sm font-medium transition-colors motion-reduce:transition-none ${FOCUS_RING} ${
                  active ? "bg-blue-50 text-blue-700" : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {item.label}
              </a>
            );
          })}
          <a
            href="#"
            className={`flex h-10 items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-50 hover:text-zinc-900 motion-reduce:transition-none ${FOCUS_RING}`}
          >
            <Settings2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            Settings
          </a>
        </div>
      </nav>

      <div className="flex items-center gap-2.5 border-t border-zinc-200 px-4 py-3">
        <Avatar actor={CURRENT_USER} size={30} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-xs font-medium text-zinc-900">{CURRENT_USER.name}</p>
          <p className="truncate text-[11px] font-normal text-zinc-500">{CURRENT_USER.role}</p>
        </div>
      </div>
    </div>
  );
}

export function Sidebar({ workspaceIndex, onCycleWorkspace }: { workspaceIndex: number; onCycleWorkspace: () => void }) {
  return (
    <div className="hidden w-64 shrink-0 border-r border-zinc-200 bg-white lg:block">
      <SidebarContent workspaceIndex={workspaceIndex} onCycleWorkspace={onCycleWorkspace} />
    </div>
  );
}

export function MobileDrawer({
  open,
  onClose,
  workspaceIndex,
  onCycleWorkspace,
}: {
  open: boolean;
  onClose: () => void;
  workspaceIndex: number;
  onCycleWorkspace: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 lg:hidden">
      <button
        type="button"
        aria-label="Close navigation"
        onClick={onClose}
        className="absolute inset-0 bg-zinc-900/40"
      />
      <div className="relative flex h-full w-72 flex-col bg-white shadow-xl">
        <div className="absolute right-2 top-2">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className={`flex h-9 w-9 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 ${FOCUS_RING}`}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <SidebarContent workspaceIndex={workspaceIndex} onCycleWorkspace={onCycleWorkspace} />
      </div>
    </div>
  );
}
