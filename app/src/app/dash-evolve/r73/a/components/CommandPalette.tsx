"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, CornerDownLeft } from "lucide-react";

export interface CommandAction {
  id: string;
  label: string;
  hint: string;
  onSelect: () => void;
}

// The outer component only decides whether the dialog is mounted. Mounting
// a fresh `CommandPaletteDialog` instance on every open (rather than keeping
// one long-lived instance and resetting its `query`/`activeIndex` from a
// `useEffect` keyed on `open`) gives each re-open brand-new initial state
// for free, via plain `useState` initializers — no effect-driven state sync
// needed at all.
export function CommandPalette({
  open,
  onClose,
  actions,
}: {
  open: boolean;
  onClose: () => void;
  actions: CommandAction[];
}) {
  if (!open) return null;
  return <CommandPaletteDialog onClose={onClose} actions={actions} />;
}

function CommandPaletteDialog({
  onClose,
  actions,
}: {
  onClose: () => void;
  actions: CommandAction[];
}) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) => a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q)
    );
  }, [actions, query]);

  // Mount-only: this component exists only while the palette is open (its
  // parent unmounts it on close), so this effect runs exactly once per open
  // and never calls setState — it only moves focus, a plain imperative DOM
  // side effect, not a state sync.
  useEffect(() => {
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, []);

  // activeIndex is clamped against the current filtered length at use time
  // (render), instead of being reset by a separate effect keyed on `query`.
  const effectiveIndex = filtered.length === 0 ? -1 : Math.min(activeIndex, filtered.length - 1);

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(Math.max(i, 0) + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const action = filtered[effectiveIndex];
      if (action) {
        action.onSelect();
        onClose();
      }
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[14vh]">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close command palette"
        onClick={onClose}
        className="fixed inset-0 bg-zinc-900/40"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onKeyDown={handleKeyDown}
        className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl"
      >
        <div className="flex items-center gap-2.5 border-b border-zinc-200 px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-zinc-600" aria-hidden="true" />
          <label htmlFor="command-palette-input" className="sr-only">
            Search commands
          </label>
          <input
            id="command-palette-input"
            ref={inputRef}
            type="text"
            autoComplete="off"
            value={query}
            onChange={(e) => {
              // Resetting activeIndex here, directly inside the event
              // handler that changes the query, is a plain state update in
              // an event handler — not a `useEffect` + setState sync.
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Jump to a metric or action…"
            className="h-11 w-full border-0 bg-transparent text-sm font-normal text-zinc-900 placeholder:text-zinc-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2541B2] focus-visible:rounded-sm"
          />
          <kbd className="hidden shrink-0 rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[11px] font-medium text-zinc-600 sm:inline">
            Esc
          </kbd>
        </div>
        <ul aria-label="Command results" className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 && (
            <li className="px-3 py-6 text-center text-sm font-normal text-zinc-600">No matching commands.</li>
          )}
          {filtered.map((action, i) => (
            <li key={action.id}>
              <button
                type="button"
                onMouseEnter={() => setActiveIndex(i)}
                onClick={() => {
                  action.onSelect();
                  onClose();
                }}
                className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2541B2] ${
                  i === effectiveIndex ? "bg-[#EEF1FB]" : "hover:bg-zinc-50"
                }`}
              >
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-medium text-zinc-900">{action.label}</span>
                  <span className="truncate text-xs font-normal text-zinc-600">{action.hint}</span>
                </span>
                {i === effectiveIndex && <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-zinc-600" aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
