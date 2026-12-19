"use client";

import {
  Boxes,
  ChevronsUpDown,
  ClipboardList,
  LayoutGrid,
  LogOut,
  ScanFace,
  Tags,
  Undo2,
  X,
} from "lucide-react";
import { PRODUCT_NAME, WORKSPACE_NAME } from "./data";
import { FOCUS, TechAvatar } from "./ui";

const NAV_SECTIONS: { label: string; href: string; icon: typeof LayoutGrid }[] = [
  { label: "Overview", href: "#hero-throughput", icon: LayoutGrid },
  { label: "Grading backlog", href: "#grading-backlog", icon: Boxes },
  { label: "Authentication", href: "#auth-queue", icon: ScanFace },
  { label: "Listings", href: "#listing-rate", icon: Tags },
  { label: "Returns & disputes", href: "#returns-health", icon: Undo2 },
];

function SidebarBody() {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center gap-2.5 border-b border-white/10 px-4">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-500 text-zinc-950">
          <ClipboardList className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="text-[15px] font-semibold tracking-tight text-zinc-50" style={{ fontFamily: "var(--font-display-mono)" }}>
          {PRODUCT_NAME}
        </span>
      </div>

      <button
        type="button"
        className={`mx-3 mt-3 flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-zinc-950 px-2.5 text-left transition-colors hover:border-white/20 ${FOCUS}`}
      >
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-zinc-800 text-zinc-400">
          <Boxes className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-medium text-zinc-100">{WORKSPACE_NAME}</span>
          <span className="block text-[11px] text-zinc-400">Workspace</span>
        </span>
        <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
      </button>

      <nav aria-label="Primary" className="flex-1 space-y-0.5 px-3 py-4">
        {NAV_SECTIONS.map((item, i) => {
          const Icon = item.icon;
          const active = i === 0;
          return (
            <a
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[13px] font-medium transition-colors ${FOCUS} ${
                active ? "bg-sky-500/15 text-sky-200" : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {item.label}
            </a>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <button type="button" className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left transition-colors hover:bg-white/5 ${FOCUS}`}>
          <TechAvatar avatarId="1519244703995-f4e0f30006d5" name="Nadia Fox" size={28} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-medium text-zinc-100">Nadia Fox</span>
            <span className="block truncate text-[11px] text-zinc-400">Hub operations lead</span>
          </span>
          <LogOut className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function Sidebar({ drawerOpen, onCloseDrawer }: { drawerOpen: boolean; onCloseDrawer: () => void }) {
  return (
    <>
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-60 lg:flex-col lg:border-r lg:border-white/10 lg:bg-zinc-950">
        <SidebarBody />
      </aside>

      {drawerOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button type="button" aria-label="Close navigation menu" onClick={onCloseDrawer} className="absolute inset-0 bg-zinc-950/70" />
          <div className="absolute inset-y-0 left-0 flex w-72 flex-col border-r border-white/10 bg-zinc-950">
            <div className="flex justify-end px-3 pt-3">
              <button
                type="button"
                onClick={onCloseDrawer}
                aria-label="Close navigation menu"
                className={`flex h-11 w-11 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/5 hover:text-zinc-100 ${FOCUS}`}
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto" onClickCapture={onCloseDrawer}>
              <SidebarBody />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
