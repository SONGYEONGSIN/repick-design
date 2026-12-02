"use client";

import { useState } from "react";
import { Building2, ChevronsUpDown, ClipboardList, Settings, ShieldCheck, SlidersHorizontal, X } from "lucide-react";
import { WORKSPACES, type Section } from "../lib/data";
import AccountMenu from "./AccountMenu";

const NAV: { id: Section; label: string; icon: typeof ClipboardList }[] = [
  { id: "queue", label: "Review queue", icon: ClipboardList },
  { id: "vendors", label: "Vendor directory", icon: Building2 },
  { id: "reports", label: "Reports", icon: SlidersHorizontal },
  { id: "settings", label: "Settings", icon: Settings },
];

interface SidebarProps {
  variant: "desktop" | "mobile";
  activeSection: Section;
  onNavigate: (s: Section) => void;
  workspace: string;
  setWorkspace: (w: string) => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

function SidebarBody({ activeSection, onNavigate, workspace, setWorkspace, onCloseMobile }: Omit<SidebarProps, "variant" | "mobileOpen">) {
  const [wsOpen, setWsOpen] = useState(false);

  return (
    <div className="flex h-full w-full min-w-0 flex-col bg-zinc-950">
      <div className="flex shrink-0 items-center justify-between gap-2 px-4 pt-5 pb-4">
        <div className="flex items-center gap-2 min-w-0">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-rose-500/15 text-rose-300">
            <ShieldCheck className="size-4" aria-hidden="true" />
          </span>
          <span
            className="truncate text-[17px] font-semibold tracking-tight text-zinc-50"
            style={{ fontFamily: "var(--font-display-mono)" }}
          >
            VETRA
          </span>
        </div>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="flex size-11 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="relative shrink-0 px-3">
        <button
          type="button"
          onClick={() => setWsOpen((v) => !v)}
          aria-expanded={wsOpen}
          aria-haspopup="listbox"
          className="flex w-full min-w-0 items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/60 px-2.5 py-2 text-left transition-colors motion-reduce:transition-none hover:bg-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2"
        >
          <span className="min-w-0 flex-1">
            <span className="block w-full truncate whitespace-nowrap text-[12px] font-medium text-zinc-200">{workspace}</span>
            <span className="block text-[10.5px] text-zinc-400">Workspace</span>
          </span>
          <ChevronsUpDown className="size-3.5 shrink-0 text-zinc-400" aria-hidden="true" />
        </button>

        {wsOpen && (
          <ul
            role="listbox"
            aria-label="Switch workspace"
            className="absolute inset-x-0 top-full z-20 mt-1.5 rounded-lg border border-zinc-800 bg-zinc-900 p-1 shadow-xl"
          >
            {WORKSPACES.map((ws) => (
              <li key={ws}>
                <button
                  type="button"
                  role="option"
                  aria-selected={ws === workspace}
                  onClick={() => {
                    setWorkspace(ws);
                    setWsOpen(false);
                  }}
                  className={[
                    "block w-full min-w-0 truncate whitespace-nowrap rounded-md px-2.5 py-2 text-left text-[12px] transition-colors motion-reduce:transition-none",
                    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2",
                    ws === workspace ? "bg-rose-500/15 text-rose-300" : "text-zinc-300 hover:bg-zinc-800",
                  ].join(" ")}
                >
                  {ws}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <nav className="mt-5 min-w-0 flex-1 px-3" aria-label="Primary">
        <ul className="space-y-0.5">
          {NAV.map((item) => {
            const active = activeSection === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={[
                    "flex w-full min-w-0 items-center gap-2.5 rounded-lg px-2.5 py-2.5 text-left text-[13px] font-medium transition-colors motion-reduce:transition-none",
                    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2",
                    active ? "bg-rose-500/15 text-rose-300" : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200",
                  ].join(" ")}
                >
                  <item.icon className="size-4 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate whitespace-nowrap">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="shrink-0 border-t border-zinc-800 p-3">
        <AccountMenu placement="sidebar" workspace={workspace} setWorkspace={setWorkspace} />
      </div>
    </div>
  );
}

export default function Sidebar(props: SidebarProps) {
  if (props.variant === "desktop") {
    return (
      <aside className="hidden lg:flex lg:w-[240px] lg:shrink-0 lg:border-r lg:border-zinc-800">
        <SidebarBody
          activeSection={props.activeSection}
          onNavigate={props.onNavigate}
          workspace={props.workspace}
          setWorkspace={props.setWorkspace}
        />
      </aside>
    );
  }

  // Mobile drawer mount — intentionally the SAME SidebarBody component with the SAME onNavigate
  // (and every other) prop wired through, so selecting a nav item here behaves identically to
  // the desktop aside instead of silently doing nothing.
  if (!props.mobileOpen) return null;
  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <button
        type="button"
        aria-label="Close navigation"
        onClick={props.onCloseMobile}
        className="fixed inset-0 bg-zinc-950/70"
      />
      <div className="fixed inset-y-0 left-0 w-[280px] border-r border-zinc-800 shadow-2xl">
        <SidebarBody
          activeSection={props.activeSection}
          onNavigate={(s) => {
            props.onNavigate(s);
            props.onCloseMobile?.();
          }}
          workspace={props.workspace}
          setWorkspace={props.setWorkspace}
          onCloseMobile={props.onCloseMobile}
        />
      </div>
    </div>
  );
}
