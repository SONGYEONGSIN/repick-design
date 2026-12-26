"use client";

import { Bell, CheckCircle2, ChevronDown, FlaskConical, LogOut, Menu, Plus, Search, Settings, TrendingDown, UserCircle2 } from "lucide-react";
import Image from "next/image";
import { useCallback, useState } from "react";
import { DropdownItem, DropdownPanel, useOutsideClose } from "./ui/dropdown";

const NOTIFICATIONS = [
  {
    id: "n1",
    icon: FlaskConical,
    tone: "text-amber-400",
    text: "match-v4.4-canary crossed 8% traffic ramp threshold.",
  },
  {
    id: "n2",
    icon: TrendingDown,
    tone: "text-rose-400",
    text: "match-v3.9-legacy calibration error rose above 6% \u2014 flagged for review.",
  },
  {
    id: "n3",
    icon: CheckCircle2,
    tone: "text-emerald-400",
    text: "tuned-electronics-v1 cleared its weekly calibration pass.",
  },
];

export function ChromeTopbar({
  onOpenPalette,
  onOpenMobileNav,
  onAddVariant,
  variantAdded,
}: {
  onOpenPalette: () => void;
  onOpenMobileNav: () => void;
  onAddVariant: () => void;
  variantAdded: boolean;
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const closeNotif = useCallback(() => setNotifOpen(false), []);
  const notifRef = useOutsideClose(notifOpen, closeNotif);

  const [accountOpen, setAccountOpen] = useState(false);
  const closeAccount = useCallback(() => setAccountOpen(false), []);
  const accountRef = useOutsideClose(accountOpen, closeAccount);

  return (
    <header className="flex h-[44px] shrink-0 items-center gap-2 border-b border-white/10 bg-zinc-950/80 px-4 backdrop-blur">
      <button
        type="button"
        onClick={onOpenMobileNav}
        className="flex size-9 items-center justify-center rounded-md text-zinc-400 hover:bg-white/5 hover:text-zinc-50 focus-visible:outline-2 outline-offset-2 outline-rose-400 lg:hidden"
        aria-label="Open navigation"
      >
        <Menu className="size-4.5" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onOpenPalette}
        className="flex h-9 w-full max-w-[280px] items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-2.5 text-[12.5px] text-zinc-400 hover:bg-white/10 hover:text-zinc-200 focus-visible:outline-2 outline-offset-2 outline-rose-400 sm:max-w-[320px]"
      >
        <Search className="size-3.5 shrink-0" aria-hidden="true" />
        <span className="flex-1 truncate text-left">{"Search models, decisions\u2026"}</span>
        <kbd className="hidden shrink-0 rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-sans text-[10px] text-zinc-400 sm:inline">
          {"\u2318K"}
        </kbd>
      </button>

      <div className="ml-auto flex items-center gap-1.5">
        <button
          type="button"
          onClick={onAddVariant}
          disabled={variantAdded}
          className="hidden h-9 items-center gap-1.5 rounded-lg bg-rose-500 px-3 text-[12.5px] font-medium text-zinc-950 hover:bg-rose-400 focus-visible:outline-2 outline-offset-2 outline-rose-400 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-zinc-400 sm:inline-flex"
        >
          <Plus className="size-3.5" aria-hidden="true" />
          {variantAdded ? "Shadow variant queued" : "New shadow variant"}
        </button>

        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={notifOpen}
            aria-label={`Notifications, ${NOTIFICATIONS.length} unread`}
            className="relative flex size-9 items-center justify-center rounded-md text-zinc-400 hover:bg-white/5 hover:text-zinc-50 focus-visible:outline-2 outline-offset-2 outline-rose-400"
          >
            <Bell className="size-4.5" aria-hidden="true" />
            <span className="absolute right-1.5 top-1.5 flex size-2 rounded-full bg-rose-500 ring-2 ring-zinc-950" aria-hidden="true" />
          </button>
          <DropdownPanel open={notifOpen} label="Notifications" align="right" width="w-80">
            <div className="border-b border-white/10 px-3 py-2 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
              Recent alerts
            </div>
            <ul className="max-h-72 overflow-y-auto py-1">
              {NOTIFICATIONS.map((n) => {
                const Icon = n.icon;
                return (
                  <li key={n.id} className="flex items-start gap-2.5 px-3 py-2.5 text-[12.5px] leading-snug text-zinc-300">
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
            aria-label="Account menu, Theo Marchetti"
            className="flex h-9 items-center gap-1 rounded-md pl-1 pr-1.5 hover:bg-white/5 focus-visible:outline-2 outline-offset-2 outline-rose-400"
          >
            <span className="relative size-6 shrink-0 overflow-hidden rounded-full bg-white/10">
              <Image
                src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=48&auto=format&fit=crop&crop=faces"
                alt=""
                fill
                sizes="24px"
                className="object-cover"
              />
            </span>
            <ChevronDown className="size-3 shrink-0 text-zinc-400" aria-hidden="true" />
          </button>
          <DropdownPanel open={accountOpen} label="Account menu" align="right" width="w-56">
            <div className="border-b border-white/10 px-3 py-2">
              <p className="truncate text-[12.5px] font-medium text-zinc-100">Theo Marchetti</p>
              <p className="truncate text-[11px] text-zinc-400">Pricing &amp; ML ops</p>
            </div>
            <DropdownItem icon={<UserCircle2 className="size-4 text-zinc-400" aria-hidden="true" />} onClick={() => setAccountOpen(false)}>
              View profile
            </DropdownItem>
            <DropdownItem icon={<Settings className="size-4 text-zinc-400" aria-hidden="true" />} onClick={() => setAccountOpen(false)}>
              Preferences
            </DropdownItem>
            <div className="my-1 border-t border-white/10" />
            <DropdownItem icon={<LogOut className="size-4 text-zinc-400" aria-hidden="true" />} onClick={() => setAccountOpen(false)}>
              Sign out
            </DropdownItem>
          </DropdownPanel>
        </div>
      </div>
    </header>
  );
}
