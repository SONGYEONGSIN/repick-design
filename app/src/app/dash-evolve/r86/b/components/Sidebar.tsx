"use client";

import { useEffect, useRef } from "react";
import { Columns3, Inbox, Users, BarChart3, Settings, ChevronsUpDown, X } from "lucide-react";
import { InitialsAvatar, FOCUS_RING } from "./ui";

const NAV_ITEMS = [
  { id: "board", label: "Board", icon: Columns3 },
  { id: "intake-log", label: "Intake log", icon: Inbox },
  { id: "technicians", label: "Technicians", icon: Users },
  { id: "reports", label: "Reports", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: Settings },
];

const CURRENT_USER = { name: "Priya Natarajan", title: "Ops Lead" };

function SidebarContent({ workspace, onCycleWorkspace }: { workspace: string; onCycleWorkspace: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2 px-4">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-amber-400 text-sm font-semibold text-zinc-950">
          D
        </span>
        <span className="font-[family-name:var(--font-display-grotesk)] text-[15px] font-semibold tracking-tight text-zinc-50">
          Driftwork
        </span>
      </div>

      <button
        type="button"
        onClick={onCycleWorkspace}
        className={`mx-3 flex h-11 items-center justify-between gap-2 rounded-lg border border-white/10 bg-zinc-900 px-3 text-left ${FOCUS_RING}`}
      >
        <span className="min-w-0 truncate text-xs font-medium text-zinc-200">{workspace}</span>
        <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
      </button>

      <nav aria-label="Primary" className="mt-4 flex-1 overflow-y-auto px-3">
        <div className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active = item.id === "board";
            const Icon = item.icon;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={active ? "page" : undefined}
                className={`flex h-10 items-center gap-2.5 rounded-lg px-3 text-sm font-medium transition-colors motion-reduce:transition-none ${FOCUS_RING} ${
                  active ? "bg-amber-400/10 text-amber-400" : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-50"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
              </a>
            );
          })}
        </div>
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-2.5 rounded-lg px-2 py-2">
          <InitialsAvatar initials="PN" size={32} />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-zinc-50">{CURRENT_USER.name}</p>
            <p className="truncate text-xs font-normal text-zinc-400">{CURRENT_USER.title}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Sidebar({ workspace, onCycleWorkspace }: { workspace: string; onCycleWorkspace: () => void }) {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-white/10 bg-zinc-950 lg:block">
      <SidebarContent workspace={workspace} onCycleWorkspace={onCycleWorkspace} />
    </aside>
  );
}

export function MobileDrawer({
  open,
  onClose,
  workspace,
  onCycleWorkspace,
}: {
  open: boolean;
  onClose: () => void;
  workspace: string;
  onCycleWorkspace: () => void;
}) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeButtonRef.current?.focus();
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 lg:hidden">
      <button type="button" tabIndex={-1} aria-label="Close navigation menu" onClick={onClose} className="fixed inset-0 bg-zinc-950/70" />
      <div role="dialog" aria-modal="true" aria-label="Navigation menu" className="relative flex h-full w-72 flex-col border-r border-white/10 bg-zinc-950">
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-900 hover:text-zinc-50 ${FOCUS_RING}`}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
        <SidebarContent workspace={workspace} onCycleWorkspace={onCycleWorkspace} />
      </div>
    </div>
  );
}
