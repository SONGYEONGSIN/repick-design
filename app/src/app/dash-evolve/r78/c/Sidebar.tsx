"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronDown, FolderKanban, Home, Layers, LogOut, Settings, X } from "lucide-react";
import { WORKSPACES } from "./data";
import { FOCUS_RING, cx } from "./ui";
import { useOutsideClose } from "./useOutsideClose";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: Home },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "reports", label: "Reports", icon: Layers },
  { id: "settings", label: "Settings", icon: Settings },
] as const;

export function Sidebar({ mobileOpen, onCloseMobile }: { mobileOpen: boolean; onCloseMobile: () => void }) {
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [workspace, setWorkspace] = useState(WORKSPACES[0]);
  const switcherRef = useOutsideClose(switcherOpen, () => setSwitcherOpen(false));

  const content = (
    <div className="flex h-full w-60 shrink-0 flex-col border-r border-zinc-200 bg-white">
      <div className="flex h-14 items-center justify-between gap-2 border-b border-zinc-200 px-4">
        <span
          className="text-lg font-semibold tracking-tight text-zinc-900"
          style={{ fontFamily: "var(--font-display-grotesk)" }}
        >
          Kestrel
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className={cx("-mr-1 rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 lg:hidden", FOCUS_RING)}
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <div className="relative border-b border-zinc-200 p-3" ref={switcherRef}>
        <button
          type="button"
          onClick={() => setSwitcherOpen((v) => !v)}
          aria-haspopup="listbox"
          aria-expanded={switcherOpen}
          className={cx(
            "flex w-full items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-2 text-left text-sm font-medium text-zinc-800 hover:bg-zinc-100",
            FOCUS_RING,
          )}
        >
          <span className="truncate">{workspace}</span>
          <ChevronDown size={14} aria-hidden="true" className={cx("shrink-0 text-zinc-500 transition-transform motion-reduce:transition-none", switcherOpen && "rotate-180")} />
        </button>
        {switcherOpen ? (
          <ul
            role="listbox"
            aria-label="Switch workspace"
            className="absolute left-3 right-3 top-full z-20 mt-1 overflow-hidden rounded-lg border border-zinc-200 bg-white py-1 shadow-md"
          >
            {WORKSPACES.map((w) => (
              <li key={w}>
                <button
                  type="button"
                  role="option"
                  aria-selected={w === workspace}
                  onClick={() => {
                    setWorkspace(w);
                    setSwitcherOpen(false);
                  }}
                  className={cx(
                    "block w-full truncate px-3 py-1.5 text-left text-sm hover:bg-zinc-50",
                    w === workspace ? "font-medium text-rose-700" : "text-zinc-700",
                    FOCUS_RING,
                  )}
                >
                  {w}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <nav aria-label="Primary" className="flex-1 space-y-0.5 p-3">
        {NAV_ITEMS.map((item) => {
          const active = item.id === "settings";
          const Icon = item.icon;
          const itemClass = cx(
            "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors motion-reduce:transition-none",
            active ? "bg-rose-50 text-rose-700" : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900",
          );
          // The "Settings" item is this page itself: rendered as a non-link current-page marker
          // (aria-current, not focusable) rather than a link that would just reload the same page.
          if (active) {
            return (
              <span key={item.id} aria-current="page" className={itemClass}>
                <Icon size={16} aria-hidden="true" />
                {item.label}
              </span>
            );
          }
          return (
            <a key={item.id} href="#" className={cx(itemClass, FOCUS_RING)}>
              <Icon size={16} aria-hidden="true" />
              {item.label}
            </a>
          );
        })}
      </nav>

      <div className="flex items-center gap-2.5 border-t border-zinc-200 p-3">
        <Image
          src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=64&auto=format&fit=crop"
          alt=""
          width={32}
          height={32}
          className="h-8 w-8 shrink-0 rounded-full object-cover"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-zinc-900">Liam Carter</p>
          <p className="truncate text-xs text-zinc-500">Workspace admin</p>
        </div>
        <button type="button" aria-label="Sign out" className={cx("rounded-md p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700", FOCUS_RING)}>
          <LogOut size={15} aria-hidden="true" />
        </button>
      </div>
    </div>
  );

  return (
    <>
      <div className="hidden lg:block">{content}</div>
      {mobileOpen ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-zinc-900/30" onClick={onCloseMobile} aria-hidden="true" />
          <div className="absolute inset-y-0 left-0 shadow-xl">{content}</div>
        </div>
      ) : null}
    </>
  );
}
