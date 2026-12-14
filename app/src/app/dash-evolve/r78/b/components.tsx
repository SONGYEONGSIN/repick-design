"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Bell,
  Gauge,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Server,
  Settings,
  ShieldAlert,
  UserRound,
} from "lucide-react";
import { DISPLAY_STYLE, FOCUS_RING } from "./lib";

/* ───────────────────────── ui primitives ───────────────────────── */

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-white/10 bg-zinc-900 shadow-[0_1px_0_0_rgba(255,255,255,0.03)] ${className}`}>
      {children}
    </div>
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
    <div role="group" aria-label={ariaLabel} className="inline-flex items-center gap-0.5 rounded-lg border border-white/10 bg-zinc-950 p-0.5">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`${FOCUS_RING} rounded-md px-3 py-1.5 text-xs font-medium motion-safe:transition-colors motion-safe:duration-150 ${
              active ? "bg-amber-500/15 text-amber-300" : "text-zinc-400 hover:text-zinc-100"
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
      className={`absolute top-[calc(100%+6px)] z-50 min-w-[14rem] rounded-lg border border-white/10 bg-zinc-900 p-1.5 shadow-lg ${
        align === "end" ? "right-0" : "left-0"
      }`}
    >
      {children}
    </div>
  );
}

export function PopoverItem({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={`${FOCUS_RING} flex w-full min-w-0 items-center gap-2 rounded-md px-2.5 py-2 text-left text-sm font-normal text-zinc-300 hover:bg-white/5`}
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
  { id: "capacity", label: "Capacity", icon: Gauge },
  { id: "clusters", label: "Clusters", icon: Server },
  { id: "alerts", label: "Alerts", icon: ShieldAlert },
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
        <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={onCloseDrawer} aria-hidden="true" />
      ) : null}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-white/10 bg-zinc-950 transition-transform duration-200 motion-reduce:transition-none lg:static lg:translate-x-0 ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-full w-full min-w-0 flex-col gap-6 p-4">
          <div className="flex h-11 min-w-0 items-center gap-2.5 px-1">
            <span
              aria-hidden="true"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-amber-500/15 text-sm font-bold text-amber-300"
            >
              T
            </span>
            <span className="flex min-w-0 flex-1 flex-col items-start text-left">
              <span style={DISPLAY_STYLE} className="truncate text-sm font-bold tracking-tight text-zinc-50">
                Tessera
              </span>
              <span className="w-full truncate text-xs font-normal text-zinc-400">Capacity workspace</span>
            </span>
          </div>

          <nav aria-label="Primary" className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="px-2.5 pb-1 text-[11px] font-medium uppercase tracking-wide text-zinc-400">Monitor</p>
            {NAV_ITEMS.slice(0, 2).map((item) => (
              <NavButton key={item.id} item={item} active={item.id === activeNavId} onNavigate={onNavigate} onCloseDrawer={onCloseDrawer} />
            ))}
            <p className="px-2.5 pb-1 pt-3 text-[11px] font-medium uppercase tracking-wide text-zinc-400">Manage</p>
            {NAV_ITEMS.slice(2).map((item) => (
              <NavButton key={item.id} item={item} active={item.id === activeNavId} onNavigate={onNavigate} onCloseDrawer={onCloseDrawer} />
            ))}
          </nav>

          <div className="flex min-w-0 items-center gap-2.5 rounded-lg border border-white/10 bg-zinc-900 p-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-xs font-bold text-amber-300">
              RK
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-zinc-100">Rhea Kapoor</span>
              <span className="block truncate text-xs font-normal text-zinc-400">Platform SRE</span>
            </span>
            <button
              type="button"
              aria-label="Sign out"
              className={`${FOCUS_RING} flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-zinc-400 hover:bg-white/5 hover:text-zinc-100`}
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

function NavButton({
  item,
  active,
  onNavigate,
  onCloseDrawer,
}: {
  item: NavItem;
  active: boolean;
  onNavigate: (id: string) => void;
  onCloseDrawer: () => void;
}) {
  const Icon = item.icon;
  return (
    <button
      type="button"
      onClick={() => {
        onNavigate(item.id);
        onCloseDrawer();
      }}
      aria-current={active ? "page" : undefined}
      className={`${FOCUS_RING} flex h-10 min-w-0 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium motion-safe:transition-colors motion-safe:duration-150 ${
        active ? "bg-amber-500/15 text-amber-200" : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
      }`}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span className="truncate">{item.label}</span>
    </button>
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
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-white/10 bg-zinc-950/95 px-4 backdrop-blur sm:px-6">
      <button
        type="button"
        onClick={onOpenDrawer}
        aria-label="Open navigation menu"
        className={`${FOCUS_RING} flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/5 lg:hidden`}
      >
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      <button
        ref={searchButtonRef}
        type="button"
        onClick={onOpenPalette}
        className={`${FOCUS_RING} flex h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-white/10 bg-zinc-900 px-3.5 text-left text-sm font-normal text-zinc-400 hover:border-white/20 sm:max-w-sm`}
      >
        <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="truncate">Search clusters, hours…</span>
        <span className="ml-auto hidden shrink-0 items-center gap-0.5 rounded-md border border-white/10 bg-zinc-950 px-1.5 py-0.5 text-[11px] font-medium text-zinc-400 sm:flex">
          ⌘K
        </span>
      </button>

      <button
        type="button"
        className={`${FOCUS_RING} hidden h-11 shrink-0 items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 text-sm font-medium text-zinc-900 hover:bg-amber-400 sm:flex`}
      >
        New alert rule
      </button>

      <div className="relative shrink-0">
        <button
          ref={notifRef}
          type="button"
          onClick={() => setNotifOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={notifOpen}
          aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
          className={`${FOCUS_RING} relative flex h-11 w-11 items-center justify-center rounded-lg text-zinc-300 hover:bg-white/5`}
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
          {unreadCount > 0 ? <span aria-hidden="true" className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-amber-400" /> : null}
        </button>
        <Popover open={notifOpen} onClose={() => setNotifOpen(false)} anchorRef={notifRef} label="Notifications">
          <PopoverItem onClick={() => setNotifOpen(false)}>use1-prod crossed 88% CPU at 13:00</PopoverItem>
          <PopoverItem onClick={() => setNotifOpen(false)}>Capacity snapshot refreshed 4 minutes ago</PopoverItem>
        </Popover>
      </div>

      <div className="relative shrink-0">
        <button
          ref={accountRef}
          type="button"
          onClick={() => setAccountOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={accountOpen}
          aria-label="RK, account menu for Rhea Kapoor"
          className={`${FOCUS_RING} flex h-11 w-11 items-center justify-center rounded-full bg-amber-500/15 text-xs font-bold text-amber-300 hover:bg-amber-500/25`}
        >
          RK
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

/** Mounted by the parent only while open so query/active-index state starts
 * fresh on every open via remount, with no reset-on-prop-change effect. */
export function CommandPalette({ onClose, actions }: { onClose: () => void; actions: CommandAction[] }) {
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
    if (event.key === "Escape") onClose();
    else if (event.key === "ArrowDown") {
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
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 pt-[12vh]" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="w-full max-w-lg rounded-xl border border-white/10 bg-zinc-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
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
            className={`${FOCUS_RING} w-full min-w-0 rounded-md border-none bg-transparent text-sm text-zinc-100 outline-none placeholder:text-zinc-400`}
            placeholder="Jump to a cluster, metric or view…"
            aria-label="Command palette input"
          />
          <span className="shrink-0 rounded-md border border-white/10 px-1.5 py-0.5 text-[11px] font-medium text-zinc-400">Esc</span>
        </div>
        <ul id={listboxId} role="listbox" aria-label="Command results" className="max-h-72 overflow-y-auto p-1.5">
          {filtered.length === 0 ? (
            <li className="px-3 py-6 text-center text-sm text-zinc-400">No matches.</li>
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
                    i === activeIndex ? "bg-amber-500/15 text-amber-200" : "text-zinc-300"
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
