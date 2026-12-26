"use client";

import { useState } from "react";
import { Bell, ChevronDown, LogOut, Menu, Plus, Search, Settings, User } from "lucide-react";
import { CURRENT_USER, NOTIFICATIONS } from "./data";
import { FOCUS_RING } from "./focus";
import { useOutsideClose } from "./ui";

export function Topbar({
  onMenuClick,
  onSearchClick,
  onNewEndpoint,
}: {
  onMenuClick: () => void;
  onSearchClick: () => void;
  onNewEndpoint: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b border-white/10 bg-zinc-950/95 px-4 backdrop-blur sm:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open navigation"
        className={`${FOCUS_RING} flex size-11 shrink-0 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/5 hover:text-zinc-50 lg:hidden`}
      >
        <Menu aria-hidden="true" className="size-4.5" />
      </button>

      <button
        type="button"
        onClick={onSearchClick}
        className={`${FOCUS_RING} flex h-11 w-full max-w-[320px] items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 text-[13px] text-zinc-400 hover:bg-white/10 hover:text-zinc-200 sm:max-w-[360px]`}
      >
        <Search aria-hidden="true" className="size-4 shrink-0" />
        <span className="min-w-0 flex-1 truncate text-left">Search endpoints, events…</span>
        <kbd className="hidden shrink-0 items-center gap-0.5 rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-sans text-[10.5px] font-medium text-zinc-400 sm:inline-flex">
          ⌘K
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-2">
        <PrimaryActionButton onClick={onNewEndpoint} />
        <NotificationsMenu />
        <AvatarMenu />
      </div>
    </header>
  );
}

function PrimaryActionButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${FOCUS_RING} hidden h-11 items-center gap-1.5 whitespace-nowrap rounded-lg bg-rose-600 px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-rose-500 sm:inline-flex`}
    >
      <Plus aria-hidden="true" className="size-4" />
      New endpoint
    </button>
  );
}

function NotificationsMenu() {
  const [open, setOpen] = useState(false);
  const ref = useOutsideClose<HTMLDivElement>(open, () => setOpen(false));
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Notifications, ${NOTIFICATIONS.length} unread`}
        className={`${FOCUS_RING} relative flex size-11 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/5 hover:text-zinc-50`}
      >
        <Bell aria-hidden="true" className="size-4.5" />
        <span aria-hidden="true" className="absolute right-2.5 top-2.5 flex size-2 rounded-full bg-rose-500 ring-2 ring-zinc-950" />
      </button>
      {open ? (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+8px)] z-20 w-80 overflow-hidden rounded-xl border border-white/10 bg-zinc-900 shadow-xl"
        >
          <div className="border-b border-white/10 px-3.5 py-2.5 text-[12.5px] font-medium text-zinc-100">Notifications</div>
          <ul className="max-h-72 overflow-y-auto">
            {NOTIFICATIONS.map((n) => (
              <li key={n.id} className="border-b border-white/5 px-3.5 py-2.5 text-[12.5px] last:border-0">
                <p className="text-zinc-200">{n.text}</p>
                <p className="mt-1 text-[11px] text-zinc-400">{n.time}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function AvatarMenu() {
  const [open, setOpen] = useState(false);
  const ref = useOutsideClose<HTMLDivElement>(open, () => setOpen(false));
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`${FOCUS_RING} flex h-11 items-center gap-1.5 rounded-lg pl-1 pr-2 hover:bg-white/5`}
      >
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-[11px] font-medium text-zinc-200">
          {CURRENT_USER.initials}
        </span>
        <ChevronDown aria-hidden="true" className="hidden size-3.5 text-zinc-500 sm:block" />
      </button>
      {open ? (
        <div role="menu" className="absolute right-0 top-[calc(100%+8px)] z-20 w-56 overflow-hidden rounded-xl border border-white/10 bg-zinc-900 p-1 shadow-xl">
          <div className="px-2.5 py-2 text-[12.5px] font-medium text-zinc-100">{CURRENT_USER.name}</div>
          <div className="px-2.5 pb-2 text-[11.5px] text-zinc-400">{CURRENT_USER.email}</div>
          <div className="my-1 h-px bg-white/10" />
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
