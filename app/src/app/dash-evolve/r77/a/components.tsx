"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Bell,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  ScrollText,
  Search,
  Settings,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { FOCUS_RING } from "./lib";

/* ───────────────────────── ui primitives ───────────────────────── */

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-zinc-200 bg-white shadow-sm ${className}`}>
      {children}
    </div>
  );
}

type Tone = "neutral" | "warn" | "bad" | "pending" | "accent";

const TONE_CLASSES: Record<Tone, string> = {
  neutral: "bg-zinc-100 text-zinc-700",
  warn: "bg-amber-50 text-amber-800",
  bad: "bg-rose-50 text-rose-800",
  pending: "bg-zinc-100 text-zinc-600",
  accent: "bg-green-50 text-green-800",
};

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: Tone }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-4 ${TONE_CLASSES[tone]}`}>
      {children}
    </span>
  );
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  ariaLabel: string;
}) {
  return (
    <div role="group" aria-label={ariaLabel} className="inline-flex items-center gap-0.5 rounded-lg border border-zinc-200 bg-zinc-50 p-0.5">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`${FOCUS_RING} rounded-md px-3 py-1.5 text-xs font-medium motion-safe:transition-colors motion-safe:duration-150 ${
              active ? "bg-white text-green-800 shadow-sm" : "text-zinc-500 hover:text-zinc-900"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

export function Popover({
  open,
  onClose,
  anchorRef,
  label,
  align = "end",
  children,
}: {
  open: boolean;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
  label: string;
  align?: "start" | "end";
  children: ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    function handlePointer(event: PointerEvent) {
      const target = event.target as Node;
      if (panelRef.current?.contains(target)) return;
      if (anchorRef.current?.contains(target)) return;
      onClose();
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
        anchorRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose, anchorRef]);

  if (!open) return null;

  return (
    <div
      ref={panelRef}
      role="menu"
      aria-label={label}
      className={`absolute top-[calc(100%+6px)] z-50 min-w-[14rem] rounded-lg border border-zinc-200 bg-white p-1.5 shadow-lg ${
        align === "end" ? "right-0" : "left-0"
      }`}
    >
      {children}
    </div>
  );
}

export function PopoverItem({
  children,
  onClick,
}: {
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={`${FOCUS_RING} flex w-full min-w-0 items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm font-normal text-zinc-700 hover:bg-zinc-50`}
    >
      {children}
    </button>
  );
}

/* ───────────────────────── app shell ───────────────────────── */

export interface NavItem {
  id: string;
  label: string;
  icon: typeof LayoutDashboard;
}

export const NAV_ITEMS: NavItem[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "reconciliation", label: "Reconciliation", icon: ListChecks },
  { id: "policies", label: "Policies", icon: ShieldCheck },
  { id: "reports", label: "Reports", icon: ScrollText },
];

export function Sidebar({
  activeNavId,
  onNavigate,
  drawerOpen,
  onCloseDrawer,
}: {
  activeNavId: string;
  onNavigate: (id: string) => void;
  drawerOpen: boolean;
  onCloseDrawer: () => void;
}) {
  return (
    <>
      {drawerOpen ? (
        <div className="fixed inset-0 z-30 bg-black/30 lg:hidden" onClick={onCloseDrawer} aria-hidden="true" />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-zinc-200 bg-white transition-transform duration-200 motion-reduce:transition-none lg:static lg:translate-x-0 ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-full w-full min-w-0 flex-col gap-6 p-4">
          <div className="flex h-11 min-w-0 items-center gap-2.5 px-1">
            <span
              aria-hidden="true"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-green-700 text-sm font-bold text-white"
            >
              P
            </span>
            <span className="flex min-w-0 flex-1 flex-col items-start text-left">
              <span className="truncate text-sm font-bold text-zinc-900">Parity</span>
              <span className="w-full truncate text-xs font-normal text-zinc-500">Finance workspace</span>
            </span>
          </div>

          <nav aria-label="Primary" className="flex min-w-0 flex-1 flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = item.id === activeNavId;
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onNavigate(item.id);
                    onCloseDrawer();
                  }}
                  aria-current={active ? "page" : undefined}
                  className={`${FOCUS_RING} flex h-10 min-w-0 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium motion-safe:transition-colors motion-safe:duration-150 ${
                    active ? "bg-green-50 text-green-800" : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex min-w-0 items-center gap-2.5 rounded-lg border border-zinc-200 bg-zinc-50 p-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-100 text-xs font-bold text-green-800">
              SR
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-zinc-900">Sana Ruiz</span>
              <span className="block truncate text-xs font-normal text-zinc-500">AP reconciliation lead</span>
            </span>
            <button
              type="button"
              aria-label="Sign out"
              className={`${FOCUS_RING} flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-zinc-500 hover:bg-white hover:text-zinc-900`}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

export function Topbar({
  onOpenDrawer,
  onOpenPalette,
  searchButtonRef,
  unreadCount,
}: {
  onOpenDrawer: () => void;
  onOpenPalette: () => void;
  searchButtonRef: React.RefObject<HTMLButtonElement | null>;
  unreadCount: number;
}) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const notifRef = useRef<HTMLButtonElement | null>(null);
  const accountRef = useRef<HTMLButtonElement | null>(null);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-zinc-200 bg-white/95 px-4 backdrop-blur sm:px-6">
      <button
        type="button"
        onClick={onOpenDrawer}
        aria-label="Open navigation menu"
        className={`${FOCUS_RING} flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-50 lg:hidden`}
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      <button
        ref={searchButtonRef}
        type="button"
        onClick={onOpenPalette}
        className={`${FOCUS_RING} flex h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 text-left text-sm font-normal text-zinc-500 hover:border-zinc-300 sm:max-w-sm`}
      >
        <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="truncate">Search entries, employees…</span>
        <span className="ml-auto hidden shrink-0 items-center gap-0.5 rounded-md border border-zinc-200 bg-white px-1.5 py-0.5 text-[11px] font-medium text-zinc-500 sm:flex">
          ⌘K
        </span>
      </button>

      <button
        type="button"
        className={`${FOCUS_RING} hidden h-11 shrink-0 items-center gap-1.5 rounded-lg bg-green-700 px-3.5 text-sm font-medium text-white hover:bg-green-800 sm:flex`}
      >
        New batch
      </button>

      <div className="relative shrink-0">
        <button
          ref={notifRef}
          type="button"
          onClick={() => setNotifOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={notifOpen}
          aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
          className={`${FOCUS_RING} relative flex h-11 w-11 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-50`}
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
          {unreadCount > 0 ? (
            <span
              aria-hidden="true"
              className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-green-600"
            />
          ) : null}
        </button>
        <Popover open={notifOpen} onClose={() => setNotifOpen(false)} anchorRef={notifRef} label="Notifications">
          <PopoverItem onClick={() => setNotifOpen(false)}>2 entries flagged this morning</PopoverItem>
          <PopoverItem onClick={() => setNotifOpen(false)}>Card feed synced 6 minutes ago</PopoverItem>
        </Popover>
      </div>

      <div className="relative shrink-0">
        <button
          ref={accountRef}
          type="button"
          onClick={() => setAccountOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={accountOpen}
          aria-label="SR, account menu for Sana Ruiz"
          className={`${FOCUS_RING} flex h-11 w-11 items-center justify-center rounded-full bg-green-100 text-xs font-bold text-green-800 hover:bg-green-200`}
        >
          SR
        </button>
        <Popover open={accountOpen} onClose={() => setAccountOpen(false)} anchorRef={accountRef} label="Account menu">
          <PopoverItem onClick={() => setAccountOpen(false)}>
            <Settings className="h-4 w-4" aria-hidden="true" /> Settings
          </PopoverItem>
          <PopoverItem onClick={() => setAccountOpen(false)}>
            <UserRound className="h-4 w-4" aria-hidden="true" /> Profile
          </PopoverItem>
          <PopoverItem onClick={() => setAccountOpen(false)}>
            <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
          </PopoverItem>
        </Popover>
      </div>
    </header>
  );
}

/* ───────────────────────── command palette ───────────────────────── */

export interface CommandAction {
  id: string;
  label: string;
  hint?: string;
  onRun: () => void;
}

/**
 * Mounted by the parent only while open (`{paletteOpen && <CommandPalette .../>}`)
 * rather than always-rendered-and-early-returning-null — this gives it fresh
 * `query`/`rawActiveIndex` state on every open for free via remounting, with
 * no "reset state when a prop flips" effect. `activeIndex` is clamped from
 * `rawActiveIndex` during render (not synchronized back with a second
 * effect) so it never points past the end of the currently filtered list.
 */
export function CommandPalette({
  onClose,
  actions,
}: {
  onClose: () => void;
  actions: CommandAction[];
}) {
  const [query, setQuery] = useState("");
  const [rawActiveIndex, setRawActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listboxId = "palette-listbox";

  const filtered = actions.filter((a) => a.label.toLowerCase().includes(query.toLowerCase()));
  const activeIndex = Math.min(rawActiveIndex, Math.max(filtered.length - 1, 0));

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Escape") {
      onClose();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setRawActiveIndex(Math.min(activeIndex + 1, Math.max(filtered.length - 1, 0)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setRawActiveIndex(Math.max(activeIndex - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      const action = filtered[activeIndex];
      if (action) {
        action.onRun();
        onClose();
      }
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/30 pt-[12vh]" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="w-full max-w-lg rounded-xl border border-zinc-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-zinc-200 px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
          <input
            ref={inputRef}
            role="combobox"
            aria-expanded="true"
            aria-controls={listboxId}
            aria-activedescendant={filtered[activeIndex] ? `palette-opt-${filtered[activeIndex].id}` : undefined}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            className={`${FOCUS_RING} w-full min-w-0 rounded-md border-none bg-transparent text-sm text-zinc-900 outline-none placeholder:text-zinc-400`}
            placeholder="Jump to a section or run a command…"
            aria-label="Command palette input"
          />
          <span className="shrink-0 rounded-md border border-zinc-200 px-1.5 py-0.5 text-[11px] font-medium text-zinc-500">Esc</span>
        </div>
        <ul id={listboxId} role="listbox" aria-label="Command results" className="max-h-72 overflow-y-auto p-1.5">
          {filtered.length === 0 ? (
            <li className="px-3 py-6 text-center text-sm text-zinc-500">No matches.</li>
          ) : (
            filtered.map((action, i) => (
              <li key={action.id} role="presentation">
                <button
                  id={`palette-opt-${action.id}`}
                  type="button"
                  role="option"
                  aria-selected={i === activeIndex}
                  tabIndex={-1}
                  onMouseEnter={() => setRawActiveIndex(i)}
                  onClick={() => {
                    action.onRun();
                    onClose();
                  }}
                  className={`flex w-full min-w-0 items-center justify-between rounded-md px-3 py-2 text-left text-sm ${
                    i === activeIndex ? "bg-green-50 text-green-900" : "text-zinc-700"
                  }`}
                >
                  <span className="truncate">{action.label}</span>
                  {action.hint ? <span className="ml-3 shrink-0 text-xs text-zinc-400">{action.hint}</span> : null}
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
