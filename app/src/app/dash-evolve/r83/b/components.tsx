"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Bell,
  Check,
  ChevronDown,
  GitCommitHorizontal,
  LayoutDashboard,
  LogOut,
  Menu,
  ScrollText,
  Search,
  type LucideIcon,
} from "lucide-react";
import { DISPLAY_STYLE, FOCUS_RING } from "./lib";

/* ───────────────────────── primitives ───────────────────────── */

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-white/10 bg-zinc-900 shadow-[0_1px_0_0_rgba(255,255,255,0.03)] ${className}`}>
      {children}
    </div>
  );
}

export type Tone = "neutral" | "low" | "medium" | "high" | "info";

const TONE_CLASSES: Record<Tone, string> = {
  neutral: "bg-zinc-800 text-zinc-300",
  low: "bg-emerald-500/15 text-emerald-300",
  medium: "bg-amber-500/15 text-amber-300",
  high: "bg-red-500/15 text-red-300",
  info: "bg-rose-500/15 text-rose-300",
};

export function Badge({ children, tone = "neutral", icon: Icon }: { children: ReactNode; tone?: Tone; icon?: LucideIcon }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium leading-4 ${TONE_CLASSES[tone]}`}>
      {Icon ? <Icon className="h-3 w-3 shrink-0" aria-hidden="true" /> : null}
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
    <div role="group" aria-label={ariaLabel} className="inline-flex items-center gap-0.5 rounded-lg border border-white/10 bg-zinc-950 p-0.5">
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={`${FOCUS_RING} h-8 rounded-md px-3 text-xs font-medium motion-safe:transition-colors motion-safe:duration-150 ${
              active ? "bg-rose-500/15 text-rose-300" : "text-zinc-400 hover:text-zinc-100"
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

/** Small inline trend line — normalized against its own series min/max,
 * coordinates rounded to 2 decimals. Purely decorative (the numbers that
 * matter are rendered as text beside it, never only on this shape). */
export function Sparkline({ values, width = 96, height = 28 }: { values: number[]; width?: number; height?: number }) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const step = width / (values.length - 1 || 1);
  const points = values.map((v, i) => {
    const x = Math.round(i * step * 100) / 100;
    const y = Math.round((height - ((v - min) / range) * height) * 100) / 100;
    return `${x},${y}`;
  });
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true" className="shrink-0 overflow-visible">
      <polyline fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" points={points.join(" ")} />
    </svg>
  );
}

/* ───────────────────────── app shell ───────────────────────── */

export interface NavItem {
  id: string;
  label: string;
  icon: typeof LayoutDashboard;
}

export const NAV_ITEMS: NavItem[] = [
  { id: "board", label: "Change board", icon: LayoutDashboard },
  { id: "log", label: "Change log", icon: ScrollText },
];

interface Workspace {
  id: string;
  name: string;
  meta: string;
}

const WORKSPACES: Workspace[] = [
  { id: "core", name: "Core Platform", meta: "22 active changes" },
  { id: "payments", name: "Payments Platform", meta: "6 active changes" },
  { id: "data", name: "Data Platform", meta: "4 active changes" },
];

/**
 * Workspace switcher — deliberately NOT the catalog's usual
 * `aria-haspopup="listbox"` floating overlay. This is an inline disclosure:
 * the trigger button toggles `aria-expanded` and the option list renders
 * directly beneath it in normal flow (pushing the nav down), like an
 * accordion rather than a layered popover. No `position: absolute`, no
 * `role="listbox"`/`role="option"` — just a labelled group of plain
 * buttons with `aria-current` on the selected one. Still fully reachable
 * by Tab and dismissible with Escape.
 */
export function WorkspaceSwitcher() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState(WORKSPACES[0]);
  const groupRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  return (
    <div
      ref={groupRef}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          triggerRef.current?.focus();
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="workspace-options"
        onClick={() => setOpen((v) => !v)}
        className={`${FOCUS_RING} flex h-11 w-full min-w-0 items-center gap-2.5 rounded-lg px-1 text-left`}
      >
        <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-rose-500/15 text-sm font-bold text-rose-300">
          S
        </span>
        <span className="flex min-w-0 flex-1 flex-col items-start text-left">
          <span style={DISPLAY_STYLE} className="truncate text-sm font-bold text-zinc-50">
            Slipway
          </span>
          <span className="w-full truncate text-xs font-normal text-zinc-400">{current.name}</span>
        </span>
        <ChevronDown aria-hidden="true" className={`h-4 w-4 shrink-0 text-zinc-400 motion-safe:transition-transform motion-safe:duration-150 ${open ? "rotate-180" : ""}`} />
      </button>

      {open ? (
        <div id="workspace-options" aria-label="Switch workspace" className="mt-1.5 flex flex-col gap-0.5 rounded-lg border border-white/10 bg-zinc-900 p-1">
          {WORKSPACES.map((w) => {
            const active = w.id === current.id;
            return (
              <button
                key={w.id}
                type="button"
                aria-current={active ? "true" : undefined}
                onClick={() => {
                  setCurrent(w);
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
                className={`${FOCUS_RING} flex min-w-0 items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-sm motion-safe:transition-colors motion-safe:duration-150 ${
                  active ? "bg-rose-500/10 text-rose-200" : "text-zinc-300 hover:bg-white/5"
                }`}
              >
                <span className="min-w-0">
                  <span className="block truncate font-medium">{w.name}</span>
                  <span className="block truncate text-xs font-normal text-zinc-400">{w.meta}</span>
                </span>
                {active ? <Check className="h-4 w-4 shrink-0" aria-hidden="true" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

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
      {drawerOpen ? <div className="fixed inset-0 z-30 bg-black/60 lg:hidden" onClick={onCloseDrawer} aria-hidden="true" /> : null}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col border-r border-white/10 bg-zinc-950 motion-safe:transition-transform motion-safe:duration-200 lg:static lg:translate-x-0 ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-full w-full min-w-0 flex-col gap-6 overflow-y-auto p-4">
          <WorkspaceSwitcher />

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
                    active ? "bg-rose-500/15 text-rose-200" : "text-zinc-400 hover:bg-white/5 hover:text-zinc-100"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex min-w-0 items-center gap-2.5 rounded-lg border border-white/10 bg-zinc-900 p-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-rose-500/15 text-xs font-bold text-rose-300">RW</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-zinc-100">Rhea Walcott</span>
              <span className="block truncate text-xs font-normal text-zinc-400">Platform on-call</span>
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
        <span className="truncate">Search changes, services…</span>
        <span className="ml-auto hidden shrink-0 items-center gap-0.5 rounded-md border border-white/10 bg-zinc-950 px-1.5 py-0.5 text-[11px] font-medium text-zinc-400 sm:flex">
          ⌘K
        </span>
      </button>

      <button
        type="button"
        className={`${FOCUS_RING} hidden h-11 shrink-0 items-center gap-1.5 rounded-lg bg-rose-500 px-3.5 text-sm font-medium text-zinc-950 hover:bg-rose-400 sm:flex`}
      >
        <GitCommitHorizontal className="h-4 w-4" aria-hidden="true" />
        Propose change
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
          <PopoverItem onClick={() => setNotifOpen(false)}>CH-4806 has been stalled on review for 2h+</PopoverItem>
          <PopoverItem onClick={() => setNotifOpen(false)}>CH-4813 finished applying to production</PopoverItem>
        </Popover>
      </div>

      <div className="relative shrink-0">
        <button
          ref={accountRef}
          type="button"
          onClick={() => setAccountOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={accountOpen}
          aria-label="RW, account menu for Rhea Walcott"
          className={`${FOCUS_RING} flex h-11 w-11 items-center justify-center rounded-full bg-rose-500/15 text-xs font-bold text-rose-300 hover:bg-rose-500/25`}
        >
          RW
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

/** Mounted by the parent only while open, so its query/active-index state
 * starts fresh on every open via a real remount — never a setState-in-effect
 * reset keyed on a prop. */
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
            placeholder="Jump to a change or service…"
            aria-label="Command palette input"
          />
          <span className="shrink-0 rounded-md border border-white/10 px-1.5 py-0.5 text-[11px] font-medium text-zinc-400">Esc</span>
        </div>
        {/* role="listbox" lives on this wrapping div, never on the native
            <ul> itself — the <ul> keeps its default list semantics and the
            div supplies the overriding widget role. */}
        <div id={listboxId} role="listbox" aria-label="Command results" className="max-h-72 overflow-y-auto p-1.5">
          <ul>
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
                      i === activeIndex ? "bg-rose-500/15 text-rose-200" : "text-zinc-300"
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
    </div>
  );
}
