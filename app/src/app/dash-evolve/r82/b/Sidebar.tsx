"use client";

import { useState } from "react";
import {
  Blocks,
  Building2,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  ScrollText,
  Settings,
  User,
  Webhook,
  X,
} from "lucide-react";
import { BRAND, CURRENT_USER, WORKSPACE } from "./data";
import { FOCUS_RING } from "./focus";
import { useOutsideClose } from "./ui";

const NAV_ITEMS = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "endpoints", label: "Endpoints", icon: Webhook, active: true },
  { key: "event-log", label: "Event log", icon: ScrollText },
  { key: "integrations", label: "Integrations", icon: Blocks },
  { key: "settings", label: "Settings", icon: Settings },
] as const;

export function Sidebar({ mobileOpen, onMobileClose }: { mobileOpen: boolean; onMobileClose: () => void }) {
  return (
    <>
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-40 bg-zinc-950/70 lg:hidden"
          aria-hidden="true"
          onClick={onMobileClose}
        />
      ) : null}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r border-white/10 bg-zinc-950 transition-transform duration-200 motion-reduce:transition-none lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between gap-2 border-b border-white/10 px-4">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-rose-600">
              <Webhook aria-hidden="true" className="size-4 text-white" />
            </span>
            <span className="truncate text-[14px] font-medium tracking-tight text-zinc-50">{BRAND}</span>
          </div>
          <button
            type="button"
            onClick={onMobileClose}
            aria-label="Close navigation"
            className={`${FOCUS_RING} flex size-8 items-center justify-center rounded-md text-zinc-400 hover:bg-white/5 hover:text-zinc-50 lg:hidden`}
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>

        <div className="px-3 pt-3">
          <WorkspaceSwitcher />
        </div>

        <nav aria-label="Primary" className="flex-1 space-y-0.5 px-3 pt-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = "active" in item && item.active;
            return (
              <button
                key={item.key}
                type="button"
                aria-current={active ? "page" : undefined}
                className={`${FOCUS_RING} flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium transition-colors ${
                  active ? "bg-rose-500/15 text-rose-300" : "text-zinc-400 hover:bg-white/5 hover:text-zinc-50"
                }`}
              >
                <Icon aria-hidden="true" className="size-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3">
          <UserMenu />
        </div>
      </aside>
    </>
  );
}

function WorkspaceSwitcher() {
  const [open, setOpen] = useState(false);
  const ref = useOutsideClose<HTMLDivElement>(open, () => setOpen(false));
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`${FOCUS_RING} flex h-9 w-full items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-2.5 text-left text-[12.5px] font-medium text-zinc-200 hover:bg-white/10`}
      >
        <Building2 aria-hidden="true" className="size-3.5 shrink-0 text-zinc-400" />
        <span className="min-w-0 flex-1 truncate">{WORKSPACE}</span>
        <ChevronDown aria-hidden="true" className="size-3.5 shrink-0 text-zinc-500" />
      </button>
      {open ? (
        <div
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-10 overflow-hidden rounded-lg border border-white/10 bg-zinc-900 p-1 shadow-xl"
        >
          {[WORKSPACE, "Northfield Ledger — EU"].map((w) => (
            <button
              key={w}
              type="button"
              role="option"
              aria-selected={w === WORKSPACE}
              onClick={() => setOpen(false)}
              className={`${FOCUS_RING} flex h-8 w-full items-center rounded-md px-2 text-left text-[12.5px] text-zinc-200 hover:bg-white/5`}
            >
              {w}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function UserMenu() {
  const [open, setOpen] = useState(false);
  const ref = useOutsideClose<HTMLDivElement>(open, () => setOpen(false));
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`${FOCUS_RING} flex h-10 w-full items-center gap-2.5 rounded-lg px-1.5 text-left hover:bg-white/5`}
      >
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-[11px] font-medium text-zinc-200">
          {CURRENT_USER.initials}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[12.5px] font-medium text-zinc-100">{CURRENT_USER.name}</span>
          <span className="block truncate text-[11px] text-zinc-400">{CURRENT_USER.role}</span>
        </span>
        <ChevronDown aria-hidden="true" className="size-3.5 shrink-0 text-zinc-500" />
      </button>
      {open ? (
        <div
          role="menu"
          className="absolute bottom-[calc(100%+6px)] left-0 right-0 z-10 overflow-hidden rounded-lg border border-white/10 bg-zinc-900 p-1 shadow-xl"
        >
          <div className="px-2.5 py-2 text-[11.5px] text-zinc-400">{CURRENT_USER.email}</div>
          <button type="button" role="menuitem" className={`${FOCUS_RING} flex h-8 w-full items-center gap-2 rounded-md px-2.5 text-left text-[12.5px] text-zinc-200 hover:bg-white/5`}>
            <User aria-hidden="true" className="size-3.5" /> Profile
          </button>
          <button type="button" role="menuitem" className={`${FOCUS_RING} flex h-8 w-full items-center gap-2 rounded-md px-2.5 text-left text-[12.5px] text-zinc-200 hover:bg-white/5`}>
            <Settings aria-hidden="true" className="size-3.5" /> Settings
          </button>
          <button type="button" role="menuitem" className={`${FOCUS_RING} flex h-8 w-full items-center gap-2 rounded-md px-2.5 text-left text-[12.5px] text-rose-300 hover:bg-white/5`}>
            <LogOut aria-hidden="true" className="size-3.5" /> Log out
          </button>
        </div>
      ) : null}
    </div>
  );
}
