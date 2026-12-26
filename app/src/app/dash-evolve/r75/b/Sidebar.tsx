"use client";

import { useState } from "react";
import { Anchor, Inbox, Users, BarChart3, Zap, Settings, ChevronsUpDown, Check } from "lucide-react";
import { FOCUS_RING } from "./ui";

const NAV_ITEMS = [
  { label: "Inbox", icon: Inbox, active: true },
  { label: "Customers", icon: Users, active: false },
  { label: "Reports", icon: BarChart3, active: false },
  { label: "Macros", icon: Zap, active: false },
  { label: "Settings", icon: Settings, active: false },
];

const WORKSPACES = ["Acme Corp", "Northwind Inc", "Globex Co"];

export function Sidebar({ onNavigate }: { onNavigate: (label: string) => void }) {
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [workspace, setWorkspace] = useState(WORKSPACES[0]);

  return (
    <div className="flex h-full flex-col bg-zinc-950">
      <div className="flex h-16 items-center gap-2 px-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15">
          <Anchor className="h-[18px] w-[18px] text-emerald-400" aria-hidden="true" />
        </div>
        <span
          className="truncate text-[17px] font-semibold text-zinc-50"
          style={{ fontFamily: "var(--font-display-grotesk)" }}
        >
          Harbor
        </span>
      </div>

      <div className="relative px-3 pb-2">
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={switcherOpen}
          onClick={() => setSwitcherOpen((v) => !v)}
          className={`flex h-9 w-full items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-2.5 text-left transition-colors hover:bg-white/10 ${FOCUS_RING}`}
        >
          <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-zinc-100">{workspace}</span>
          <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
        </button>
        {switcherOpen ? (
          <ul role="menu" aria-label="Switch workspace" className="absolute left-3 right-3 top-10 z-30 rounded-lg border border-white/10 bg-zinc-900 py-1 shadow-lg shadow-black/40">
            {WORKSPACES.map((w) => (
              <li role="none" key={w}>
                <button
                  role="menuitem"
                  type="button"
                  onClick={() => {
                    setSwitcherOpen(false);
                    if (w !== workspace) {
                      onNavigate(`Switching to ${w}`);
                    } else {
                      setWorkspace(w);
                    }
                  }}
                  className={`flex w-full items-center gap-2 px-3 py-2 text-left text-[13px] text-zinc-200 hover:bg-white/5 ${FOCUS_RING}`}
                >
                  <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center">
                    {w === workspace ? <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" /> : null}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{w}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <nav className="mt-2 flex-1 space-y-0.5 px-3">
        <SectionLabel>Workspace</SectionLabel>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          if (item.active) {
            return (
              <button
                key={item.label}
                type="button"
                aria-current="page"
                onClick={() => onNavigate(item.label)}
                className={`flex w-full items-center gap-2.5 rounded-lg bg-emerald-500/15 px-2.5 py-2 text-[13px] font-medium text-emerald-400 transition-colors ${FOCUS_RING}`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {item.label}
              </button>
            );
          }
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => onNavigate(item.label)}
              className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-medium text-zinc-400 transition-colors hover:bg-white/5 hover:text-zinc-100 ${FOCUS_RING}`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-2.5 rounded-lg px-2 py-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 text-[11px] font-semibold text-zinc-200" aria-hidden="true">
            TK
          </span>
          <div className="min-w-0 flex-1 text-left">
            <p className="truncate text-[13px] font-medium text-zinc-100">Theo Kade</p>
            <p className="truncate text-[12px] font-normal text-zinc-400">Support lead</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function SectionLabel({ children }: { children: string }) {
  return <p className="px-2 pb-1 pt-2 text-[11px] font-medium uppercase tracking-wider text-zinc-400">{children}</p>;
}
