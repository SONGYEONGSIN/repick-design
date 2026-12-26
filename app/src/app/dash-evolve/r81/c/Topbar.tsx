"use client";

import { Bell, Menu, Plus, Search } from "lucide-react";
import { FOCUS_RING, IconButton, PrimaryButton } from "./ui";

export function Topbar({
  onOpenPalette,
  onOpenMobileNav,
}: {
  onOpenPalette: () => void;
  onOpenMobileNav: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 flex h-[44px] shrink-0 items-center justify-between gap-3 border-b border-zinc-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-2">
        <IconButton aria-label="Open navigation" onClick={onOpenMobileNav} className="h-9 w-9 lg:hidden">
          <Menu className="h-4 w-4" aria-hidden="true" />
        </IconButton>
        <button
          type="button"
          onClick={onOpenPalette}
          className={`hidden min-w-0 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm text-zinc-500 transition-colors hover:border-zinc-300 hover:text-zinc-700 sm:flex ${FOCUS_RING}`}
        >
          <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">Jump to account…</span>
          <kbd className="ml-6 shrink-0 rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500">
            ⌘K
          </kbd>
        </button>
        <IconButton aria-label="Search accounts" onClick={onOpenPalette} className="h-9 w-9 sm:hidden">
          <Search className="h-4 w-4" aria-hidden="true" />
        </IconButton>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <PrimaryButton className="h-9 px-3 text-xs">
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          New review
        </PrimaryButton>
        <button
          type="button"
          aria-label="Notifications, 2 unread"
          className={`relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 ${FOCUS_RING}`}
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
          <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-rose-600" aria-hidden="true" />
        </button>
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-100 text-[11px] font-bold text-zinc-700">
          JT
        </span>
      </div>
    </header>
  );
}
