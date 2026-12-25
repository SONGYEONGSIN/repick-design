"use client";

import type { KeyboardEvent, ReactNode } from "react";
import { Bell, FileDown, Menu, Search } from "lucide-react";
import { FOCUS_RING, PrimaryButton } from "./ui";

const ALERTS = [
  { id: "a1", text: "Credit utilization drifted outside its baseline range." },
  { id: "a2", text: "Chargeback rate drifted outside its baseline range." },
  { id: "a3", text: "Device trust score entered the watch range." },
];

/**
 * Deliberately-varied chrome primitive: the notification and account menus below use no
 * `useState` open/close flag and no document-level "click outside" listener (the shape most
 * candidates in this catalog converge on). Each menu is a `group relative` wrapper whose panel is
 * shown purely via `group-focus-within`, matching the browser's own focus semantics — clicking a
 * non-focusable area naturally blurs the trigger and closes the panel with zero JS state.
 */
function FocusPopoverMenu({
  label,
  buttonIcon,
  badge,
  children,
}: {
  label: string;
  buttonIcon: ReactNode;
  badge?: boolean;
  children: ReactNode;
}) {
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }

  return (
    <div className="group relative" onKeyDown={handleKeyDown}>
      <button
        type="button"
        aria-label={label}
        onClick={(e) => e.currentTarget.focus()}
        className={`relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 ${FOCUS_RING}`}
      >
        {buttonIcon}
        {badge ? <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-400" aria-hidden="true" /> : null}
      </button>
      <div
        role="menu"
        aria-label={label}
        className="invisible absolute right-0 top-full z-30 mt-2 w-72 origin-top-right scale-95 rounded-xl border border-zinc-800 bg-zinc-900 p-1.5 opacity-0 shadow-lg transition-[opacity,transform,visibility] duration-100 group-focus-within:visible group-focus-within:scale-100 group-focus-within:opacity-100"
      >
        {children}
      </div>
    </div>
  );
}

export function Topbar({ onOpenPalette, onOpenMobileNav }: { onOpenPalette: () => void; onOpenMobileNav: () => void }) {
  return (
    <header className="sticky top-0 z-30 flex min-h-[44px] shrink-0 flex-wrap items-center justify-between gap-3 border-b border-zinc-800 bg-zinc-950/95 px-4 py-2 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-2">
        <button
          type="button"
          aria-label="Open navigation"
          onClick={onOpenMobileNav}
          className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 lg:hidden ${FOCUS_RING}`}
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onOpenPalette}
          className={`hidden h-11 min-w-0 items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-sm text-zinc-400 hover:border-zinc-700 hover:text-zinc-100 sm:flex ${FOCUS_RING}`}
        >
          <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">Search features&hellip;</span>
          <kbd className="ml-6 shrink-0 rounded border border-zinc-800 bg-zinc-950 px-1.5 py-0.5 text-[10px] font-medium text-zinc-400">
            &#8984;K
          </kbd>
        </button>
        <button
          type="button"
          aria-label="Search features"
          onClick={onOpenPalette}
          className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 sm:hidden ${FOCUS_RING}`}
        >
          <Search className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <PrimaryButton className="px-3 text-xs sm:px-4 sm:text-sm">
          <FileDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Export report</span>
          <span className="sm:hidden">Export</span>
        </PrimaryButton>

        <FocusPopoverMenu label="Notifications, 3 unread" buttonIcon={<Bell className="h-4 w-4" aria-hidden="true" />} badge>
          <p className="px-2.5 py-2 text-[11px] font-medium uppercase tracking-wide text-zinc-400">Recent alerts</p>
          {ALERTS.map((alert) => (
            <button
              key={alert.id}
              type="button"
              role="menuitem"
              className={`block w-full rounded-lg px-2.5 py-2 text-left text-sm text-zinc-200 hover:bg-zinc-800 ${FOCUS_RING}`}
            >
              {alert.text}
            </button>
          ))}
        </FocusPopoverMenu>

        <FocusPopoverMenu
          label="PR, account menu for Priya Raghunathan"
          buttonIcon={<span className="text-[11px] font-bold text-zinc-100">PR</span>}
        >
          <div className="px-2.5 py-2">
            <p className="truncate text-sm font-medium text-zinc-100">Priya Raghunathan</p>
            <p className="truncate text-xs text-zinc-400">Data platform &middot; Covalt Analytics</p>
          </div>
          <div className="my-1 h-px bg-zinc-800" />
          <button type="button" role="menuitem" className={`block w-full rounded-lg px-2.5 py-2 text-left text-sm text-zinc-200 hover:bg-zinc-800 ${FOCUS_RING}`}>
            Profile settings
          </button>
          <button type="button" role="menuitem" className={`block w-full rounded-lg px-2.5 py-2 text-left text-sm text-zinc-200 hover:bg-zinc-800 ${FOCUS_RING}`}>
            Workspace settings
          </button>
          <button type="button" role="menuitem" className={`block w-full rounded-lg px-2.5 py-2 text-left text-sm text-zinc-200 hover:bg-zinc-800 ${FOCUS_RING}`}>
            Log out
          </button>
        </FocusPopoverMenu>
      </div>
    </header>
  );
}
