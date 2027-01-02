"use client";

import { AlertTriangle, Bell, CheckCircle2, ChevronDown, LogOut, Menu, Plus, Search, Settings, UserCircle2 } from "lucide-react";
import Image from "next/image";
import { useCallback, useState } from "react";
import { DELAYED_VEHICLES } from "./data";
import { DropdownItem, DropdownPanel, useOutsideClose } from "./ui";

const NOTIFICATIONS = [
  { id: "n1", icon: AlertTriangle, tone: "text-amber-600", text: "RH-102 is running 18 minutes behind on Eastgate Industrial Park." },
  { id: "n2", icon: AlertTriangle, tone: "text-amber-600", text: "RH-113 flagged delayed after a reroute around Southbank Freight." },
  { id: "n3", icon: CheckCircle2, tone: "text-emerald-600", text: "Harbor Core cleared its morning stop block 12 minutes early." },
];

export function Topbar({
  onOpenPalette,
  onOpenMobileNav,
  onDispatchStop,
  dispatched,
}: {
  onOpenPalette: () => void;
  onOpenMobileNav: () => void;
  onDispatchStop: () => void;
  dispatched: boolean;
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const closeNotif = useCallback(() => setNotifOpen(false), []);
  const notifRef = useOutsideClose(notifOpen, closeNotif);

  const [accountOpen, setAccountOpen] = useState(false);
  const closeAccount = useCallback(() => setAccountOpen(false), []);
  const accountRef = useOutsideClose(accountOpen, closeAccount);

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-zinc-200 bg-white/90 px-4 backdrop-blur">
      <button
        type="button"
        onClick={onOpenMobileNav}
        className="flex size-11 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 lg:hidden"
        aria-label="Open navigation"
      >
        <Menu className="size-4.5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onOpenPalette}
        className="flex h-11 w-full max-w-[280px] items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 text-[12.5px] text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:max-w-[320px]"
      >
        <Search className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="flex-1 truncate text-left">{"Search vehicles, territories\u2026"}</span>
        <kbd className="hidden shrink-0 rounded border border-zinc-200 bg-white px-1.5 py-0.5 font-sans text-[10px] text-zinc-500 sm:inline">
          {"\u2318K"}
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-1.5">
        <button
          type="button"
          onClick={onDispatchStop}
          disabled={dispatched}
          className="hidden h-11 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 text-[12.5px] font-medium text-white hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:bg-zinc-100 disabled:text-zinc-600 sm:inline-flex"
        >
          <Plus className="size-3.5" aria-hidden="true" />
          {dispatched ? "Stop queued" : "Dispatch new stop"}
        </button>

        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={notifOpen}
            aria-label={`Notifications, ${DELAYED_VEHICLES} vehicles delayed`}
            className="relative flex size-11 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <Bell className="size-4.5" aria-hidden="true" />
            <span className="absolute right-2.5 top-2.5 flex size-2 rounded-full border-2 border-white bg-amber-600" aria-hidden="true" />
          </button>
          <DropdownPanel open={notifOpen} label="Notifications" align="right" width="w-80">
            <div className="border-b border-zinc-200 px-3 py-2 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              Recent alerts
            </div>
            <ul className="max-h-72 overflow-y-auto py-1">
              {NOTIFICATIONS.map((n) => {
                const Icon = n.icon;
                return (
                  <li key={n.id} className="flex items-start gap-2.5 px-3 py-2.5 text-[12.5px] leading-snug text-zinc-700">
                    <Icon className={`mt-0.5 size-3.5 shrink-0 ${n.tone}`} aria-hidden="true" />
                    <span>{n.text}</span>
                  </li>
                );
              })}
            </ul>
          </DropdownPanel>
        </div>

        <div ref={accountRef} className="relative">
          <button
            type="button"
            onClick={() => setAccountOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={accountOpen}
            aria-label="Account menu, Dana Whitfield"
            className="flex h-11 items-center gap-1 rounded-md pl-1 pr-1.5 hover:bg-zinc-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <span className="relative size-7 shrink-0 overflow-hidden rounded-full bg-zinc-100">
              <Image
                src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=56&auto=format&fit=crop&crop=faces"
                alt=""
                fill
                sizes="28px"
                className="object-cover"
              />
            </span>
            <ChevronDown className="size-3 shrink-0 text-zinc-500" aria-hidden="true" />
          </button>
          <DropdownPanel open={accountOpen} label="Account menu" align="right" width="w-56">
            <div className="border-b border-zinc-200 px-3 py-2">
              <p className="truncate text-[12.5px] font-medium text-zinc-900">Dana Whitfield</p>
              <p className="truncate text-[11px] text-zinc-500">Dispatch lead</p>
            </div>
            <DropdownItem icon={<UserCircle2 className="size-4 text-zinc-500" aria-hidden="true" />} onClick={() => setAccountOpen(false)}>
              View profile
            </DropdownItem>
            <DropdownItem icon={<Settings className="size-4 text-zinc-500" aria-hidden="true" />} onClick={() => setAccountOpen(false)}>
              Preferences
            </DropdownItem>
            <div className="my-1 border-t border-zinc-200" />
            <DropdownItem icon={<LogOut className="size-4 text-zinc-500" aria-hidden="true" />} onClick={() => setAccountOpen(false)}>
              Sign out
            </DropdownItem>
          </DropdownPanel>
        </div>
      </div>
    </header>
  );
}
