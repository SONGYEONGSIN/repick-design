"use client";

import { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  Check,
  ChevronsUpDown,
  FileBarChart2,
  LayoutDashboard,
  ListChecks,
  Settings2,
  UsersRound,
  X,
} from "lucide-react";
import { Avatar } from "./ui";
import { useOutsideClose } from "./hooks";

const NAV = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Capacity calendar", icon: CalendarDays, current: true },
  { label: "Roster", icon: UsersRound },
  { label: "QA queue", icon: ListChecks },
  { label: "Reports", icon: FileBarChart2 },
  { label: "Settings", icon: Settings2 },
];

const WORKSPACES = ["repick Ops Console", "repick Marketplace"];

function WorkspaceSwitcher() {
  const [open, setOpen] = useState(false);
  const [workspace, setWorkspace] = useState(WORKSPACES[0]);
  const ref = useRef<HTMLDivElement>(null);
  useOutsideClose(ref, open, () => setOpen(false));

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex h-9 w-full items-center justify-between rounded-lg border border-white/10 bg-white/5 px-2.5 text-xs text-zinc-300 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
      >
        <span className="truncate">{workspace}</span>
        <ChevronsUpDown className="size-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
      </button>
      {open ? (
        <div
          role="listbox"
          aria-label="Switch workspace"
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 rounded-lg border border-white/10 bg-zinc-900 p-1 shadow-xl"
        >
          {WORKSPACES.map((w) => (
            <button
              key={w}
              type="button"
              role="option"
              aria-selected={w === workspace}
              onClick={() => {
                setWorkspace(w);
                setOpen(false);
              }}
              className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-xs text-zinc-300 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-rose-500"
            >
              <span className="truncate">{w}</span>
              {w === workspace ? <Check className="size-3.5 shrink-0 text-rose-400" aria-hidden="true" /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function SidebarContent() {
  return (
    <div className="flex h-full flex-col gap-5 px-4 py-5">
      <div className="flex items-center gap-2 px-0.5">
        <span className="flex size-8 items-center justify-center rounded-lg bg-rose-600 text-sm font-bold text-white">
          B
        </span>
        <span className="text-[15px] font-semibold tracking-tight text-zinc-50">Benchlight</span>
      </div>

      <WorkspaceSwitcher />

      <nav aria-label="Primary" className="flex-1">
        <ul className="flex flex-col gap-0.5">
          {NAV.map(({ label, icon: Icon, current }) => (
            <li key={label}>
              <a
                href="#"
                aria-current={current ? "page" : undefined}
                className={`flex h-10 items-center gap-2.5 rounded-lg px-2.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500 ${
                  current
                    ? "border border-rose-500/20 bg-rose-500/10 text-rose-300"
                    : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
                }`}
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex items-center gap-2.5 border-t border-white/10 pt-4">
        <Avatar name="Jordan Lee" size={34} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-zinc-100">Jordan Lee</p>
          <p className="truncate text-xs text-zinc-400">Ops lead</p>
        </div>
      </div>
    </div>
  );
}

export function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-white/10 bg-zinc-950 md:block">
      <SidebarContent />
    </aside>
  );
}

export function SidebarDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  useOutsideClose(ref, open, onClose);

  useEffect(() => {
    if (open) {
      triggerRef.current = document.activeElement as HTMLElement | null;
      closeBtnRef.current?.focus();
    } else {
      triggerRef.current?.focus();
    }
  }, [open]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 md:hidden">
      <div className="absolute inset-0 bg-black/60" aria-hidden="true" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-label"
        className="absolute left-0 top-0 h-full w-72 max-w-[85vw] border-r border-white/10 bg-zinc-950"
      >
        <span id="drawer-label" className="sr-only">
          Navigation
        </span>
        <div className="flex justify-end px-3 pt-3">
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/5 hover:text-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>
        <SidebarContent />
      </div>
    </div>
  );
}
