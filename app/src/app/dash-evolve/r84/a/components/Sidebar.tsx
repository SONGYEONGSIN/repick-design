"use client";

import { useEffect, useRef } from "react";
import {
  LayoutGrid,
  ShieldAlert,
  ArrowUpCircle,
  Wallet,
  BookOpen,
  BarChart3,
  ChevronsUpDown,
  X,
} from "lucide-react";
import { Avatar, FOCUS_RING } from "./ui";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "disputes", label: "Disputes", icon: ShieldAlert },
  { id: "escalations", label: "Escalations", icon: ArrowUpCircle },
  { id: "payment-holds", label: "Payment holds", icon: Wallet },
  { id: "policies", label: "Policies", icon: BookOpen },
  { id: "reports", label: "Reports", icon: BarChart3 },
];

function SidebarContent({
  workspace,
  onCycleWorkspace,
  activeId,
}: {
  workspace: string;
  onCycleWorkspace: () => void;
  activeId: string;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center gap-2 px-4">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-orange-500 text-sm font-semibold text-zinc-950">B</span>
        <span className="text-sm font-semibold text-zinc-50">Backstop</span>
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
            const active = item.id === activeId;
            const Icon = item.icon;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={active ? "page" : undefined}
                className={`flex h-10 items-center gap-2.5 rounded-lg px-3 text-sm font-medium transition-colors motion-reduce:transition-none ${FOCUS_RING} ${
                  active ? "bg-orange-500/15 text-orange-300" : "text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-50"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </a>
            );
          })}
        </div>
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-2.5 rounded-lg px-2 py-2">
          <Avatar name="Jae-won Oh" photoId="1507003211169-0a1dd7228f2d" size={32} />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-zinc-50">Jae-won Oh</p>
            <p className="truncate text-xs font-normal text-zinc-400">Trust &amp; safety agent</p>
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
}: {
  workspace: string;
  onCycleWorkspace: () => void;
  activeId: string;
}) {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-white/10 bg-zinc-950 lg:block">
      <SidebarContent workspace={workspace} onCycleWorkspace={onCycleWorkspace} activeId={activeId} />
    </aside>
  );
}

export function MobileDrawer({
  open,
  onClose,
  workspace,
  onCycleWorkspace,
  activeId,
}: {
  open: boolean;
  onClose: () => void;
  workspace: string;
  onCycleWorkspace: () => void;
  activeId: string;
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
      <button type="button" tabIndex={-1} aria-label="Close navigation menu" onClick={onClose} className="fixed inset-0 bg-black/60" />
      <div role="dialog" aria-modal="true" aria-label="Navigation menu" className="relative flex h-full w-72 flex-col border-r border-white/10 bg-zinc-950">
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/[0.06] hover:text-zinc-50 ${FOCUS_RING}`}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
        <SidebarContent workspace={workspace} onCycleWorkspace={onCycleWorkspace} activeId={activeId} />
      </div>
    </div>
  );
}
