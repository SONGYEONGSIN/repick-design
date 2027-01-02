"use client";

import { useEffect, useRef } from "react";
import { Inbox, UserCheck, ArrowUpCircle, CheckCircle2, BookOpen, BarChart3, ChevronsUpDown, X } from "lucide-react";
import { Avatar, FOCUS_RING } from "./ui";
import { AGENT } from "../lib/data";

const NAV_ITEMS = [
  { id: "inbox", label: "Inbox", icon: Inbox },
  { id: "assigned", label: "Assigned to me", icon: UserCheck },
  { id: "escalated", label: "Escalated", icon: ArrowUpCircle },
  { id: "resolved", label: "Resolved", icon: CheckCircle2 },
  { id: "playbooks", label: "Playbooks", icon: BookOpen },
  { id: "reporting", label: "Reporting", icon: BarChart3 },
];

function SidebarContent({
  workspace,
  onCycleWorkspace,
  activeId,
  inboxCount,
}: {
  workspace: string;
  onCycleWorkspace: () => void;
  activeId: string;
  inboxCount: number;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2 px-4">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-teal-700 text-sm font-semibold text-white">S</span>
        <span className="font-[family-name:var(--font-display-wide)] text-[15px] font-semibold tracking-tight text-zinc-900">Signalhouse</span>
      </div>

      <button
        type="button"
        onClick={onCycleWorkspace}
        className={`mx-3 flex h-11 items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-left ${FOCUS_RING}`}
      >
        <span className="min-w-0 truncate text-xs font-medium text-zinc-700">{workspace}</span>
        <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-zinc-500" aria-hidden="true" />
      </button>

      <nav aria-label="Primary" className="mt-4 flex-1 overflow-y-auto px-3">
        <div className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const active = item.id === activeId;
            const Icon = item.icon;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={active ? "page" : undefined}
                className={`flex h-10 items-center gap-2.5 rounded-lg px-3 text-sm font-medium transition-colors motion-reduce:transition-none ${FOCUS_RING} ${
                  active ? "bg-teal-50 text-teal-800" : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                {item.id === "inbox" && inboxCount > 0 && (
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-teal-700 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-white">
                    {inboxCount}
                  </span>
                )}
              </a>
            );
          })}
        </div>
      </nav>

      <div className="border-t border-zinc-200 p-3">
        <div className="flex items-center gap-2.5 rounded-lg px-2 py-2">
          <Avatar name={AGENT.name} photoId={AGENT.photoId} size={32} />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-zinc-900">{AGENT.name}</p>
            <p className="truncate text-xs font-normal text-zinc-500">{AGENT.title}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Sidebar({
  workspace,
  onCycleWorkspace,
  activeId,
  inboxCount,
}: {
  workspace: string;
  onCycleWorkspace: () => void;
  activeId: string;
  inboxCount: number;
}) {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-zinc-200 bg-white lg:block">
      <SidebarContent workspace={workspace} onCycleWorkspace={onCycleWorkspace} activeId={activeId} inboxCount={inboxCount} />
    </aside>
  );
}

export function MobileDrawer({
  open,
  onClose,
  workspace,
  onCycleWorkspace,
  activeId,
  inboxCount,
}: {
  open: boolean;
  onClose: () => void;
  workspace: string;
  onCycleWorkspace: () => void;
  activeId: string;
  inboxCount: number;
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
      <button type="button" tabIndex={-1} aria-label="Close navigation menu" onClick={onClose} className="fixed inset-0 bg-zinc-900/40" />
      <div role="dialog" aria-modal="true" aria-label="Navigation menu" className="relative flex h-full w-72 flex-col border-r border-zinc-200 bg-white">
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 ${FOCUS_RING}`}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
        <SidebarContent workspace={workspace} onCycleWorkspace={onCycleWorkspace} activeId={activeId} inboxCount={inboxCount} />
      </div>
    </div>
  );
}
