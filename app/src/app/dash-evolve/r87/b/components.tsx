"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Activity,
  Bell,
  FileBarChart,
  ListChecks,
  LogOut,
  Menu,
  Package,
  ScanEye,
  Search,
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

export type Tone = "neutral" | "critical" | "high" | "medium" | "low" | "open" | "reviewing" | "cleared" | "escalated";

const TONE_CLASSES: Record<Tone, string> = {
  neutral: "bg-zinc-800 text-zinc-300",
  critical: "bg-rose-500/15 text-rose-300",
  high: "bg-orange-500/15 text-orange-300",
  medium: "bg-amber-500/15 text-amber-300",
  low: "bg-sky-500/15 text-sky-300",
  open: "bg-violet-500/15 text-violet-300",
  reviewing: "bg-amber-500/15 text-amber-300",
  cleared: "bg-zinc-800 text-zinc-400",
  escalated: "bg-rose-500/15 text-rose-300",
};

export function Badge({ children, tone = "neutral" }: { children: ReactNode; tone?: Tone }) {
  return (
    <span className={`inline-flex w-fit items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-4 ${TONE_CLASSES[tone]}`}>
      {children}
    </span>
  );
}

/** Initials avatar used for both actor chips in the feed and "avatar cells" in the review table. */
export function Avatar({ initials, automated = false, size = "sm" }: { initials: string; automated?: boolean; size?: "sm" | "md" }) {
  const dims = size === "md" ? "h-8 w-8 text-xs" : "h-6 w-6 text-[10px]";
  return (
    <span
      className={`flex ${dims} shrink-0 items-center justify-center rounded-full font-bold ${
        automated ? "bg-violet-500/15 text-violet-300" : "bg-zinc-800 text-zinc-200"
      }`}
    >
      {initials}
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
              active ? "bg-violet-500/15 text-violet-300" : "text-zinc-400 hover:text-zinc-100"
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
  icon: typeof Activity;
}

export const NAV_ITEMS: NavItem[] = [
  { id: "feed", label: "Signal feed", icon: Activity },
  { id: "queue", label: "Review queue", icon: ListChecks },
  { id: "signals", label: "Signal types", icon: ScanEye },
  { id: "listings", label: "Listings", icon: Package },
  { id: "reports", label: "Reports", icon: FileBarChart },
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
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-violet-500/15 text-sm font-bold text-violet-300"
            >
              C
            </span>
            <span className="flex min-w-0 flex-1 flex-col items-start text-left">
              <span style={DISPLAY_STYLE} className="truncate text-sm font-bold text-zinc-50">
                Custody
              </span>
              <span className="w-full truncate text-xs font-normal text-zinc-400">Trust &amp; safety workspace</span>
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
                    active ? "bg-violet-500/15 text-violet-200" : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex min-w-0 items-center gap-2.5 rounded-lg border border-white/10 bg-zinc-900 p-2.5">
            <Avatar initials="DK" size="md" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-zinc-100">Dana K.</span>
              <span className="block truncate text-xs font-normal text-zinc-400">Senior reviewer</span>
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

export function Topbar({
  onOpenDrawer,
  onOpenPalette,
  searchButtonRef,
  unreadCount,
  onPrimaryAction,
}: {
  onOpenDrawer: () => void;
  onOpenPalette: () => void;
  searchButtonRef: React.RefObject<HTMLButtonElement | null>;
  unreadCount: number;
  onPrimaryAction: () => void;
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
        <span className="truncate">Search listings, signals…</span>
        <span className="ml-auto hidden shrink-0 items-center gap-0.5 rounded-md border border-white/10 bg-zinc-950 px-1.5 py-0.5 text-[11px] font-medium text-zinc-400 sm:flex">
          ⌘K
        </span>
      </button>

      <button
        type="button"
        onClick={onPrimaryAction}
        className={`${FOCUS_RING} hidden h-11 shrink-0 items-center rounded-lg bg-violet-600 px-4 text-sm font-bold text-white hover:bg-violet-700 sm:flex`}
      >
        New case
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
          {unreadCount > 0 ? <span aria-hidden="true" className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-400" /> : null}
        </button>
        <Popover open={notifOpen} onClose={() => setNotifOpen(false)} anchorRef={notifRef} label="Notifications">
          <PopoverItem onClick={() => setNotifOpen(false)}>2 critical signals escalated this hour</PopoverItem>
          <PopoverItem onClick={() => setNotifOpen(false)}>Authenticity model v4 deployed</PopoverItem>
        </Popover>
      </div>

      <div className="relative shrink-0">
        <button
          ref={accountRef}
          type="button"
          onClick={() => setAccountOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={accountOpen}
          aria-label="DK, account menu for Dana K."
          className={`${FOCUS_RING} flex h-11 w-11 items-center justify-center rounded-full`}
        >
          <Avatar initials="DK" size="md" />
        </button>
        <Popover open={accountOpen} onClose={() => setAccountOpen(false)} anchorRef={accountRef} label="Account menu">
          <PopoverItem onClick={() => setAccountOpen(false)}>Settings</PopoverItem>
          <PopoverItem onClick={() => setAccountOpen(false)}>Sign out</PopoverItem>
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

/** Mounted by the parent only while open, so state resets via remount
 * instead of a setState-in-effect reset; `activeIndex` is clamped during
 * render rather than stored raw. */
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
            className={`${FOCUS_RING} w-full min-w-0 rounded-md border-none bg-transparent text-sm text-zinc-100 placeholder:text-zinc-400`}
            placeholder="Jump to a section or signal type…"
            aria-label="Command palette input"
          />
          <span className="shrink-0 rounded-md border border-white/10 px-1.5 py-0.5 text-[11px] font-medium text-zinc-400">Esc</span>
        </div>
        {/* `role="listbox"` sits on this `<div>`, never directly on a native `<ul>`/`<ol>` —
            the options below are plain `<div>`s too, each carrying `role="option"` on the
            button inside it, so no native list element carries an ARIA role anywhere here. */}
        <div id={listboxId} role="listbox" aria-label="Command results" className="max-h-72 overflow-y-auto p-1.5">
          {filtered.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm font-normal text-zinc-400">No matches.</p>
          ) : (
            filtered.map((action, i) => (
              <div key={action.id}>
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
                  className={`flex w-full min-w-0 items-center justify-between rounded-md px-3 py-2 text-left text-sm font-normal ${
                    i === activeIndex ? "bg-violet-500/15 text-violet-200" : "text-zinc-300"
                  }`}
                >
                  <span className="truncate">{action.label}</span>
                  {action.hint ? <span className="ml-3 shrink-0 text-xs font-normal text-zinc-400">{action.hint}</span> : null}
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
