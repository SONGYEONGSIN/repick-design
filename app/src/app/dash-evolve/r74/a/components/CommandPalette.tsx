"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, CornerDownLeft } from "lucide-react";

const ACCENT = "#F97316";

export interface CommandAction {
  id: string;
  label: string;
  hint: string;
  onSelect: () => void;
}

// Mounting a fresh dialog instance on every open gives each re-open
// brand-new initial `query`/`activeIndex` state for free via `useState`
// initializers, with no effect-driven state sync needed.
export function CommandPalette({ open, onClose, actions }: { open: boolean; onClose: () => void; actions: CommandAction[] }) {
  if (!open) return null;
  return <CommandPaletteDialog onClose={onClose} actions={actions} />;
}

function CommandPaletteDialog({ onClose, actions }: { onClose: () => void; actions: CommandAction[] }) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter((a) => a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q));
  }, [actions, query]);

  useEffect(() => {
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, []);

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
      <button type="button" tabIndex={-1} aria-label="Close command palette" onClick={onClose} className="fixed inset-0 bg-black/60" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onKeyDown={handleKeyDown}
        className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 shadow-xl"
      >
        <div className="flex items-center gap-2.5 border-b border-white/10 px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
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
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Jump to a flight, channel or view…"
            className="h-11 w-full border-0 bg-transparent text-sm font-normal text-zinc-50 placeholder:text-zinc-500 focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ outlineColor: ACCENT }}
          />
          <kbd className="hidden shrink-0 rounded border border-white/10 bg-zinc-800 px-1.5 py-0.5 text-[11px] font-medium text-zinc-400 sm:inline">
            Esc
          </kbd>
        </div>
        <ul aria-label="Command results" className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 && <li className="px-3 py-6 text-center text-sm font-normal text-zinc-400">No matching commands.</li>}
          {filtered.map((action, i) => (
            <li key={action.id}>
              <button
                type="button"
                onMouseEnter={() => setActiveIndex(i)}
                onClick={() => {
                  action.onSelect();
                  onClose();
                }}
                className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2"
                style={{
                  backgroundColor: i === effectiveIndex ? `${ACCENT}26` : "transparent",
                  outlineColor: ACCENT,
                }}
              >
                <span className="flex min-w-0 flex-col">
                  <span className="block min-w-0 truncate text-sm font-medium text-zinc-50">{action.label}</span>
                  <span className="block min-w-0 truncate text-xs font-normal text-zinc-400">{action.hint}</span>
                </span>
                {i === effectiveIndex && <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-zinc-400" aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
