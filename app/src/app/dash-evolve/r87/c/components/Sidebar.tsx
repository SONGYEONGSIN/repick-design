"use client";

import { useEffect, useRef } from "react";
import { AlertTriangle, BarChart3, ChevronsUpDown, Landmark, LayoutGrid, ShieldCheck, Users, Wallet, X } from "lucide-react";
import { FOCUS, TEXT_AUX, TRANSITION, cx } from "../lib/tokens";
import { InitialsAvatar } from "./ui";
import { OPS_LEAD } from "../lib/data";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "batches", label: "Payout batches", icon: Wallet },
  { id: "disputes", label: "Disputes", icon: AlertTriangle },
  { id: "sellers", label: "Seller accounts", icon: Users },
  { id: "rules", label: "Reconciliation rules", icon: ShieldCheck },
  { id: "reports", label: "Reports", icon: BarChart3 },
];

function SidebarContent({
  workspace,
  onCycleWorkspace,
  activeId,
  disputedCount,
}: {
  workspace: string;
  onCycleWorkspace: () => void;
  activeId: string;
  disputedCount: number;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2 px-4">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-indigo-600 text-white">
          <Landmark className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="text-[15px] font-semibold tracking-tight text-zinc-900">Payrail</span>
      </div>

      <button
        type="button"
        onClick={onCycleWorkspace}
        className={cx("mx-3 flex h-11 items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-left", FOCUS)}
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
                className={cx(
                  "flex h-10 items-center gap-2.5 rounded-lg px-3 text-sm font-medium",
                  TRANSITION,
                  FOCUS,
                  active ? "bg-indigo-50 text-indigo-700" : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
                {item.id === "disputes" && disputedCount > 0 && (
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-rose-600 px-1.5 py-0.5 text-[11px] font-semibold tabular-nums text-white">{disputedCount}</span>
                )}
              </a>
            );
          })}
        </div>
      </nav>

      <div className="border-t border-zinc-200 p-3">
        <div className="flex items-center gap-2.5 rounded-lg px-2 py-2">
          <InitialsAvatar initials={OPS_LEAD.initials} size={32} />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-zinc-900">{OPS_LEAD.name}</p>
            <p className={cx("truncate text-xs font-normal", TEXT_AUX)}>{OPS_LEAD.title}</p>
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
  disputedCount,
}: {
  workspace: string;
  onCycleWorkspace: () => void;
  activeId: string;
  disputedCount: number;
}) {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-zinc-200 bg-white lg:block">
      <SidebarContent workspace={workspace} onCycleWorkspace={onCycleWorkspace} activeId={activeId} disputedCount={disputedCount} />
    </aside>
  );
}

export function MobileDrawer({
  open,
  onClose,
  workspace,
  onCycleWorkspace,
  activeId,
  disputedCount,
}: {
  open: boolean;
  onClose: () => void;
  workspace: string;
  onCycleWorkspace: () => void;
  activeId: string;
  disputedCount: number;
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
          className={cx("absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900", FOCUS)}
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
        <SidebarContent workspace={workspace} onCycleWorkspace={onCycleWorkspace} activeId={activeId} disputedCount={disputedCount} />
      </div>
    </div>
  );
}
