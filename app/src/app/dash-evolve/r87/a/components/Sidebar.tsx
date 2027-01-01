"use client";

import { useEffect, useRef } from "react";
import { BookOpen, ChevronsUpDown, FileSearch, KeyRound, SlidersHorizontal, Users, X } from "lucide-react";
import { FOCUS_RING, InitialsAvatar } from "./ui";
import { AGENT } from "../lib/data";

const NAV_ITEMS = [
  { id: "queue", label: "Verification queue", icon: KeyRound },
  { id: "sellers", label: "Seller directory", icon: Users },
  { id: "rules", label: "Risk rules", icon: SlidersHorizontal },
  { id: "audits", label: "Audit reports", icon: FileSearch },
  { id: "guide", label: "Review guide", icon: BookOpen },
];

function SidebarContent({ workspace, onCycleWorkspace, activeId }: { workspace: string; onCycleWorkspace: () => void; activeId: string }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2 px-4">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-violet-600 text-white">
          <KeyRound className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="font-[family-name:var(--font-display-grotesk)] text-[15px] font-semibold tracking-tight text-zinc-900">Keyline</span>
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
                  active ? "bg-violet-50 text-violet-700" : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate">{item.label}</span>
              </a>
            );
          })}
        </div>
      </nav>

      <div className="border-t border-zinc-200 p-3">
        <div className="flex items-center gap-2.5 rounded-lg px-2 py-2">
          <InitialsAvatar initials={AGENT.initials} size={32} />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-zinc-900">{AGENT.name}</p>
            <p className="truncate text-xs font-normal text-zinc-500">{AGENT.title}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Sidebar({ workspace, onCycleWorkspace, activeId }: { workspace: string; onCycleWorkspace: () => void; activeId: string }) {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-zinc-200 bg-white lg:block">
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
    <div className="fixed inset-0 z-50 lg:hidden">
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
        <SidebarContent workspace={workspace} onCycleWorkspace={onCycleWorkspace} activeId={activeId} />
      </div>
    </div>
  );
}
