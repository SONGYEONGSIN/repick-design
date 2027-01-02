"use client";

import { useEffect, useRef, useState } from "react";
import { Search, Menu, Bell, ChevronDown, Plus, LogOut, Info } from "lucide-react";
import { FOCUS_RING, InitialsAvatar } from "./ui";
import { AGENT, CHANNELS, GRADE_ORDER, type Channel, type ConditionGrade, type DeskNotification } from "../lib/data";

function useOutsideClose(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    function onDocPointerDown(e: PointerEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("pointerdown", onDocPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onDocPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);
  return ref;
}

export interface NewCompInput {
  title: string;
  grade: ConditionGrade;
  price: number;
  daysOnMarket: number;
  channel: Channel;
}

function AddCompPopover({ onAdd }: { onAdd: (input: NewCompInput) => void }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [grade, setGrade] = useState<ConditionGrade>("B");
  const [price, setPrice] = useState("");
  const [days, setDays] = useState("");
  const [channel, setChannel] = useState<Channel>(CHANNELS[0]);
  const [error, setError] = useState<string | null>(null);
  const ref = useOutsideClose(open, () => setOpen(false));

  function reset() {
    setTitle("");
    setGrade("B");
    setPrice("");
    setDays("");
    setChannel(CHANNELS[0]);
    setError(null);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const priceNum = Number(price);
    const daysNum = Number(days);
    if (title.trim().length === 0) {
      setError("Enter a listing title.");
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum <= 0) {
      setError("Enter a price greater than $0.");
      return;
    }
    if (!Number.isFinite(daysNum) || daysNum < 0) {
      setError("Enter days on market as 0 or more.");
      return;
    }
    onAdd({ title: title.trim(), grade, price: Math.round(priceNum), daysOnMarket: Math.round(daysNum), channel });
    reset();
    setOpen(false);
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Add comp listing"
        className={`flex h-11 items-center gap-2 rounded-lg bg-indigo-700 px-3.5 text-sm font-semibold text-white hover:bg-indigo-800 ${FOCUS_RING}`}
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">Add comp</span>
      </button>
      {open && (
        <div role="dialog" aria-label="Add comp listing" className="absolute right-0 top-12 z-30 w-80 rounded-xl border border-zinc-200 bg-white p-4 shadow-lg">
          <p className="text-sm font-semibold text-zinc-900">Add comp listing</p>
          <p className="mt-0.5 text-xs font-normal text-zinc-500">Manually log a listing you found outside the automated feed.</p>
          <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-3">
            <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700">
              Title
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Patagonia Retro-X Fleece Jacket — Men's L"
                className={`h-9 rounded-lg border border-zinc-200 px-2.5 text-sm font-normal text-zinc-900 placeholder:text-zinc-500 ${FOCUS_RING}`}
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700">
                Grade
                <select value={grade} onChange={(e) => setGrade(e.target.value as ConditionGrade)} className={`h-9 rounded-lg border border-zinc-200 px-2 text-sm font-normal text-zinc-900 ${FOCUS_RING}`}>
                  {GRADE_ORDER.map((g) => (
                    <option key={g} value={g}>
                      Grade {g}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700">
                Channel
                <select value={channel} onChange={(e) => setChannel(e.target.value as Channel)} className={`h-9 rounded-lg border border-zinc-200 px-2 text-sm font-normal text-zinc-900 ${FOCUS_RING}`}>
                  {CHANNELS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700">
                Price (USD)
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className={`h-9 rounded-lg border border-zinc-200 px-2.5 text-sm font-normal tabular-nums text-zinc-900 ${FOCUS_RING}`}
                />
              </label>
              <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700">
                Days on market
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={days}
                  onChange={(e) => setDays(e.target.value)}
                  className={`h-9 rounded-lg border border-zinc-200 px-2.5 text-sm font-normal tabular-nums text-zinc-900 ${FOCUS_RING}`}
                />
              </label>
            </div>
            {error && (
              <p className="flex items-start gap-1.5 text-xs font-normal text-zinc-600">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {error}
              </p>
            )}
            <div className="mt-1 flex items-center justify-end gap-2">
              <button type="button" onClick={() => setOpen(false)} className={`flex h-9 items-center rounded-lg px-3 text-sm font-medium text-zinc-600 hover:bg-zinc-100 ${FOCUS_RING}`}>
                Cancel
              </button>
              <button type="submit" className={`flex h-9 items-center rounded-lg bg-indigo-700 px-3.5 text-sm font-semibold text-white hover:bg-indigo-800 ${FOCUS_RING}`}>
                Add to comp set
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export function Topbar({
  onOpenMobileNav,
  onFocusSearch,
  notifications,
  onToggleRead,
  onAddComp,
  mobileNavTriggerRef,
}: {
  onOpenMobileNav: () => void;
  onFocusSearch: () => void;
  notifications: DeskNotification[];
  onToggleRead: (id: string) => void;
  onAddComp: (input: NewCompInput) => void;
  mobileNavTriggerRef?: React.RefObject<HTMLButtonElement | null>;
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const notifRef = useOutsideClose(notifOpen, () => setNotifOpen(false));
  const accountRef = useOutsideClose(accountOpen, () => setAccountOpen(false));
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b border-zinc-200 bg-white px-4 sm:px-6">
      <button
        ref={mobileNavTriggerRef}
        type="button"
        onClick={onOpenMobileNav}
        aria-label="Open navigation menu"
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 lg:hidden ${FOCUS_RING}`}
      >
        <Menu className="h-4 w-4" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onFocusSearch}
        className={`flex h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-left text-zinc-500 hover:border-zinc-300 sm:max-w-xs ${FOCUS_RING}`}
      >
        <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="min-w-0 flex-1 truncate text-sm font-normal">Search comps…</span>
        <kbd className="hidden shrink-0 rounded border border-zinc-200 bg-white px-1.5 py-0.5 text-[11px] font-medium text-zinc-500 sm:inline">⌘K</kbd>
      </button>

      <div className="ml-auto flex items-center gap-2">
        <AddCompPopover onAdd={onAddComp} />

        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((v) => !v)}
            aria-haspopup="true"
            aria-expanded={notifOpen}
            aria-label={`Notifications, ${unread} unread`}
            className={`relative flex h-11 w-11 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 ${FOCUS_RING}`}
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {unread > 0 && <span className="absolute right-2 top-2 flex h-2 w-2 rounded-full bg-indigo-600" aria-hidden="true" />}
          </button>
          {notifOpen && (
            <div role="menu" aria-label="Notifications" className="absolute right-0 top-12 z-30 w-80 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg">
              <div className="border-b border-zinc-200 px-4 py-3">
                <p className="text-sm font-semibold text-zinc-900">Notifications</p>
              </div>
              <ul className="max-h-80 overflow-y-auto">
                {notifications.map((n) => (
                  <li key={n.id} className="border-b border-zinc-100 last:border-0">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => onToggleRead(n.id)}
                      className={`flex w-full items-start gap-2 px-4 py-3 text-left hover:bg-zinc-50 ${FOCUS_RING}`}
                    >
                      <span className={`mt-1.5 flex h-1.5 w-1.5 shrink-0 rounded-full ${n.read ? "bg-transparent" : "bg-indigo-600"}`} aria-hidden="true" />
                      <span className="min-w-0 flex-1">
                        <span className={`block text-sm ${n.read ? "font-normal text-zinc-500" : "font-semibold text-zinc-900"}`}>{n.title}</span>
                        <span className="mt-0.5 block text-xs font-normal text-zinc-500">{n.detail}</span>
                        <span className="mt-1 block text-[11px] font-normal text-zinc-500">
                          {n.timeLabel} · {n.read ? "Read" : "Mark as read"}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div ref={accountRef} className="relative">
          <button
            type="button"
            onClick={() => setAccountOpen((v) => !v)}
            aria-haspopup="true"
            aria-expanded={accountOpen}
            aria-label={`${AGENT.initials} — Account menu for ${AGENT.name}`}
            className={`flex h-11 items-center gap-1.5 rounded-lg px-1.5 hover:bg-zinc-100 ${FOCUS_RING}`}
          >
            <InitialsAvatar initials={AGENT.initials} size={30} />
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-zinc-500" aria-hidden="true" />
          </button>
          {accountOpen && (
            <div role="menu" aria-label="Account menu" className="absolute right-0 top-12 z-30 w-64 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg">
              <div className="border-b border-zinc-200 px-4 py-3">
                <p className="text-sm font-medium text-zinc-900">{AGENT.name}</p>
                <p className="text-xs font-normal text-zinc-500">{AGENT.email}</p>
              </div>
              <div className="p-2">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => setAccountOpen(false)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-zinc-700 hover:bg-zinc-100 ${FOCUS_RING}`}
                >
                  <LogOut className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden="true" />
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
