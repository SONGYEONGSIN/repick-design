"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { FOCUS_RING, MUTED } from "../lib/theme";

export interface Command {
  id: string;
  label: string;
  run: () => void;
}

export function CommandPalette({ open, onClose, commands }: { open: boolean; onClose: () => void; commands: Command[] }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [wasOpen, setWasOpen] = useState(open);

  // Reset the query as part of the same render that flips `open` to true,
  // rather than reacting to it afterward in an Effect (avoids a
  // setState-in-effect on mount/prop-change).
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setQuery("");
    }
  }

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    function onKey(ev: KeyboardEvent) {
      if (ev.key === "Escape" && open) onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const filtered = commands.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-900/40 pt-24" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command menu"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-xl border border-zinc-200 bg-white p-3 shadow-xl"
      >
        <div className="flex items-center gap-2 border-b border-zinc-200 px-2 pb-2">
          <Search className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command…"
            aria-label="Command search"
            className={`w-full bg-transparent py-2 text-sm font-normal text-zinc-900 placeholder:text-zinc-500 ${FOCUS_RING}`}
          />
          <button type="button" onClick={onClose} aria-label="Close command menu" className={`shrink-0 rounded p-1 ${FOCUS_RING}`}>
            <X className="h-4 w-4 text-zinc-500" aria-hidden="true" />
          </button>
        </div>
        <ul className="mt-2 max-h-72 space-y-0.5 overflow-y-auto">
          {filtered.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => {
                  c.run();
                  onClose();
                }}
                className={`w-full rounded-lg px-2.5 py-2 text-left text-sm font-normal text-zinc-700 hover:bg-zinc-50 ${FOCUS_RING}`}
              >
                {c.label}
              </button>
            </li>
          ))}
          {filtered.length === 0 && <li className={`px-2.5 py-2 text-sm ${MUTED}`}>No matching commands.</li>}
        </ul>
      </div>
    </div>
  );
}
