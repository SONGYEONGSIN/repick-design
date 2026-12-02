"use client";

import { Menu, Plus, Search } from "lucide-react";
import NotificationsMenu from "./NotificationsMenu";
import AccountMenu from "./AccountMenu";

export default function Topbar({
  onOpenMobileNav,
  onOpenCommandPalette,
  onOpenNewReview,
  workspace,
  setWorkspace,
}: {
  onOpenMobileNav: () => void;
  onOpenCommandPalette: () => void;
  onOpenNewReview: () => void;
  workspace: string;
  setWorkspace: (w: string) => void;
}) {
  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b border-zinc-800 bg-zinc-950/95 px-3 sm:px-4">
      <button
        type="button"
        onClick={onOpenMobileNav}
        aria-label="Open navigation"
        className="flex size-11 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2 lg:hidden"
      >
        <Menu className="size-4.5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onOpenCommandPalette}
        className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 text-left text-zinc-400 transition-colors motion-reduce:transition-none hover:bg-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-400 focus-visible:outline-offset-2 sm:max-w-xs"
      >
        <Search className="size-4 shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate whitespace-nowrap text-[12.5px]">Search vendors…</span>
        <kbd className="hidden shrink-0 rounded-md border border-zinc-700 px-1.5 py-0.5 text-[10px] text-zinc-400 sm:inline">⌘K</kbd>
      </button>

      <div className="ml-auto flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={onOpenNewReview}
          aria-label="New review"
          className="flex h-11 items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 text-[12.5px] font-medium text-white transition-colors motion-reduce:transition-none hover:bg-rose-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-rose-300 focus-visible:outline-offset-2"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">New review</span>
        </button>

        <NotificationsMenu />
        <AccountMenu placement="topbar" workspace={workspace} setWorkspace={setWorkspace} />
      </div>
    </header>
  );
}
