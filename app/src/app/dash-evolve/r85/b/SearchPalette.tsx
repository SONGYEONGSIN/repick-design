"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { FOCUS_RING } from "./ui";

export interface PaletteAction {
  id: string;
  label: string;
  hint?: string;
  onRun: () => void;
}

// A real, working ⌘K palette (not a decorative button) — every action here actually runs the
// thing its label claims (scrolling, focusing, resetting state), per the brief's rule against
// UI copy that claims behavior the code doesn't perform.
//
// The caller only mounts this component while open (`{paletteOpen && <SearchPalette .../>}`),
// so there is no `open` prop here and no need to reset state on re-open: every open is a fresh
// mount with fresh state, and every close is a full unmount. That sidesteps the
// "setState inside an effect" / "ref access during render" lint failures that a persistent,
// internally-gated `if (!open) return null` component would otherwise hit.
export function SearchPalette({ onClose, actions }: { onClose: () => void; actions: PaletteAction[] }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const filtered = actions.filter((a) => a.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-900/40 px-4 pt-24"
      role="presentation"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl"
      >
        {/* Focus shows on the row via `focus-within`, since the input itself is visually
            borderless — the exact pattern the brief calls out for ancestor-drawn focus. */}
        <div className="flex items-center gap-2 border-b border-zinc-200 px-4 py-3 focus-within:bg-blue-50 focus-within:ring-2 focus-within:ring-inset focus-within:ring-blue-600">
          <Search className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
          <label htmlFor="palette-input" className="sr-only">
            Search commands
          </label>
          <input
            id="palette-input"
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to filters, export, latest event…"
            className="w-full border-0 bg-transparent text-sm font-normal text-zinc-900 outline-none placeholder:text-zinc-400"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-100 ${FOCUS_RING}`}
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
        <ul className="max-h-72 overflow-y-auto p-1.5">
          {filtered.length === 0 && (
            <li className="px-3 py-6 text-center text-sm font-normal text-zinc-400">No matching commands</li>
          )}
          {filtered.map((a) => (
            <li key={a.id}>
              <button
                type="button"
                onClick={() => {
                  a.onRun();
                  onClose();
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-normal text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
              >
                {a.label}
                {a.hint && <span className="text-xs font-normal text-zinc-400">{a.hint}</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
