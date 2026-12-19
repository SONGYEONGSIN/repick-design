"use client";

import { Menu, Search, Command, Plus, Bell } from "lucide-react";
import { Popover } from "./Popover";
import { AccountMenuContent, NotificationsContent } from "./menus";

export function Topbar({
  onOpenMobileNav,
  onOpenPalette,
  onToggleDraft,
  draftAdded,
  unreadCount,
  readIds,
  onToggleRead,
}: {
  onOpenMobileNav: () => void;
  onOpenPalette: () => void;
  onToggleDraft: () => void;
  draftAdded: boolean;
  unreadCount: number;
  readIds: string[];
  onToggleRead: (id: string) => void;
}) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-zinc-200 bg-white/95 px-4 backdrop-blur sm:px-6">
      <button
        type="button"
        onClick={onOpenMobileNav}
        aria-label="Open navigation menu"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-zinc-700 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2541B2] lg:hidden"
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onOpenPalette}
        className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-left text-sm font-normal text-zinc-600 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2541B2] sm:max-w-sm"
      >
        <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate">Search returns, orders, carriers…</span>
        <span className="ml-auto hidden shrink-0 items-center gap-0.5 rounded border border-zinc-200 bg-white px-1.5 py-0.5 text-[11px] font-medium text-zinc-600 sm:flex">
          <Command className="h-3 w-3" aria-hidden="true" />K
        </span>
      </button>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={onToggleDraft}
          aria-pressed={draftAdded}
          className="flex h-11 items-center gap-1.5 rounded-lg bg-[#2541B2] px-3.5 text-sm font-medium text-white hover:bg-[#1e3590] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2541B2]"
        >
          <Plus className={`h-4 w-4 transition-transform duration-150 motion-reduce:transition-none ${draftAdded ? "rotate-45" : ""}`} aria-hidden="true" />
          {draftAdded ? "Drafted" : "New return"}
        </button>

        <Popover
          label="Notifications"
          trigger={({ triggerProps }) => (
            <button {...triggerProps} className="relative flex h-11 w-11 items-center justify-center rounded-lg text-zinc-700 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2541B2]">
              <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
              {unreadCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-600"
                />
              )}
            </button>
          )}
        >
          <NotificationsContent readIds={readIds} onToggleRead={onToggleRead} />
        </Popover>

        <Popover
          label="Account menu"
          trigger={({ triggerProps }) => (
            <button
              {...triggerProps}
              className="flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2541B2]"
            >
              <span
                aria-hidden="true"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#2541B2] text-xs font-medium text-white"
              >
                JA
              </span>
            </button>
          )}
        >
          <AccountMenuContent onOpenPalette={onOpenPalette} />
        </Popover>
      </div>
    </header>
  );
}
