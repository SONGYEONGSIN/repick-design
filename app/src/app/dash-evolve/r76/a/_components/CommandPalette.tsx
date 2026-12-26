"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Search,
  BellRing,
  LayoutDashboard,
  Database,
  Settings,
  Plus,
  TriangleAlert,
  BarChart3,
} from "lucide-react";
import type { NavKey } from "./Sidebar";

export type PaletteAction =
  | { id: string; kind: "nav"; target: NavKey; label: string; icon: typeof Search }
  | { id: string; kind: "filter"; field: "level"; value: "error" | "warn"; label: string; icon: typeof Search }
  | { id: string; kind: "new-search"; label: string; icon: typeof Search }
  | { id: string; kind: "view"; view: "volume" | "errorRate"; label: string; icon: typeof Search };

const ACTIONS: PaletteAction[] = [
  { id: "nav-explore", kind: "nav", target: "explore", label: "Go to Explore", icon: Search },
  { id: "nav-alerts", kind: "nav", target: "alerts", label: "Go to Alerts", icon: BellRing },
  { id: "nav-dashboards", kind: "nav", target: "dashboards", label: "Go to Dashboards", icon: LayoutDashboard },
  { id: "nav-sources", kind: "nav", target: "sources", label: "Go to Sources", icon: Database },
  { id: "nav-settings", kind: "nav", target: "settings", label: "Go to Settings", icon: Settings },
  { id: "filter-error", kind: "filter", field: "level", value: "error", label: "Add filter: Level = error", icon: TriangleAlert },
  { id: "filter-warn", kind: "filter", field: "level", value: "warn", label: "Add filter: Level = warn", icon: TriangleAlert },
  { id: "new-search", kind: "new-search", label: "Create new saved search", icon: Plus },
  { id: "view-volume", kind: "view", view: "volume", label: "Switch chart to Volume view", icon: BarChart3 },
  { id: "view-error-rate", kind: "view", view: "errorRate", label: "Switch chart to Error rate view", icon: BarChart3 },
];

/**
 * Thin mount gate: the palette's state (query, selection) lives in `CommandPaletteContent`, which
 * is only ever mounted while `open` is true. That gives each opening a fresh component instance
 * with fresh `useState` initial values, so there is no need to reset state from an effect keyed
 * on `open` (the `react-hooks/set-state-in-effect` pattern this replaces).
 */
export function CommandPalette({
  open,
  onClose,
  onAction,
}: {
  open: boolean;
  onClose: () => void;
  onAction: (action: PaletteAction) => void;
}) {
  if (!open) return null;
  return <CommandPaletteContent onClose={onClose} onAction={onAction} />;
}

function CommandPaletteContent({
  onClose,
  onAction,
}: {
  onClose: () => void;
  onAction: (action: PaletteAction) => void;
}) {
  const [query, setQuery] = useState("");
  const [selectedIndexRaw, setSelectedIndexRaw] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ACTIONS;
    return ACTIONS.filter((a) => a.label.toLowerCase().includes(q));
  }, [query]);

  // Derived at render time rather than reset via an effect when `query` changes: clamping here
  // means a stale index from a longer result list is never used to read out of bounds.
  const activeIndex = Math.min(selectedIndexRaw, Math.max(results.length - 1, 0));

  useEffect(() => {
    // Focus the search field as soon as the palette mounts (this instance only ever mounts once,
    // right when the palette opens, so no `open`-keyed reset logic is needed here).
    const id = window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => window.clearTimeout(id);
  }, []);

  function selectAction(a: PaletteAction) {
    onAction(a);
    onClose();
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      onClose();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndexRaw(Math.min(activeIndex + 1, Math.max(results.length - 1, 0)));
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndexRaw(Math.max(activeIndex - 1, 0));
      return;
    }
    if (e.key === "Enter") {
      const target = results[activeIndex];
      if (target) {
        e.preventDefault();
        selectAction(target);
      }
      return;
    }
    if (e.key === "Tab" && panelRef.current) {
      const focusables = panelRef.current.querySelectorAll<HTMLElement>(
        "input, button:not([tabindex='-1'])"
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-20 sm:pt-28"
      onKeyDown={handleKeyDown}
    >
      <button
        type="button"
        aria-label="Close command palette"
        onClick={onClose}
        tabIndex={-1}
        className="fixed inset-0 bg-zinc-900/40"
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative w-full max-w-lg overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl motion-safe:animate-[rise_180ms_ease-out]"
      >
        <div className="flex items-center gap-2 border-b border-zinc-200 px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
          <label htmlFor="cmdk-input" className="sr-only">
            Search commands
          </label>
          <input
            ref={inputRef}
            id="cmdk-input"
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndexRaw(0);
            }}
            placeholder="Type a command…"
            className="min-w-0 flex-1 rounded text-sm font-normal text-zinc-900 placeholder:text-zinc-400 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
          />
          <kbd className="rounded border border-zinc-300 bg-zinc-50 px-1.5 py-0.5 text-[11px] font-medium text-zinc-600">
            Esc
          </kbd>
        </div>
        <ul className="max-h-80 overflow-y-auto p-1.5" aria-label="Commands">
          {results.length === 0 ? (
            <li className="px-3 py-6 text-center text-sm font-normal text-zinc-500">
              No matching commands.
            </li>
          ) : (
            results.map((a, i) => {
              const Icon = a.icon;
              const isActive = i === activeIndex;
              return (
                <li key={a.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setSelectedIndexRaw(i)}
                    onClick={() => selectAction(a)}
                    className={`flex w-full items-center gap-2.5 rounded-md px-3 py-2.5 text-left text-sm font-normal focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2 ${
                      isActive ? "bg-blue-50 text-blue-800" : "text-zinc-700 hover:bg-zinc-50"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="min-w-0 flex-1 truncate">{a.label}</span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}
