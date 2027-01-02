"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CornerDownLeft, Search } from "lucide-react";
import { PALETTE_ACTIONS, type PaletteAction } from "./data";
import { FOCUS } from "./ui";

export function CommandPalette({
  open,
  onClose,
  onRun,
}: {
  open: boolean;
  onClose: () => void;
  onRun: (actionId: string) => void;
}) {
  // Rendered only while `open`, so this subtree mounts fresh every time the palette
  // opens — its query/activeIndex state starts clean with no reset-on-open effect.
  if (!open) return null;
  return <PaletteDialog onClose={onClose} onRun={onRun} />;
}

function PaletteDialog({ onClose, onRun }: { onClose: () => void; onRun: (actionId: string) => void }) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo<PaletteAction[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PALETTE_ACTIONS;
    return PALETTE_ACTIONS.filter((a) => a.label.toLowerCase().includes(q) || a.group.toLowerCase().includes(q));
  }, [query]);

  // Imperative DOM focus on mount — not a setState call, so it is not a
  // react-hooks/set-state-in-effect violation.
  useEffect(() => {
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, []);

  function handleQueryChange(next: string) {
    setQuery(next);
    setActiveIndex(0);
  }

  function run(action: PaletteAction) {
    onRun(action.id);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-950/70 px-4 pt-[12vh]" role="presentation" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 shadow-2xl shadow-black/50"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            onClose();
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            setActiveIndex((i) => Math.min(i + 1, results.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActiveIndex((i) => Math.max(i - 1, 0));
          } else if (e.key === "Enter") {
            e.preventDefault();
            if (results[activeIndex]) run(results[activeIndex]);
          }
        }}
      >
        <div className="flex h-12 items-center gap-2 border-b border-white/10 px-4">
          <Search className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
          <label htmlFor="gradeline-palette-input" className="sr-only">
            Search commands
          </label>
          <input
            id="gradeline-palette-input"
            ref={inputRef}
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Switch hub, change period, jump to a section…"
            className={`h-full flex-1 rounded bg-transparent text-[14px] text-zinc-100 placeholder:text-zinc-400 ${FOCUS}`}
          />
          <kbd className="shrink-0 rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[11px] text-zinc-400">Esc</kbd>
        </div>

        <ul role="listbox" aria-label="Command results" className="max-h-80 overflow-y-auto p-1.5">
          {results.length === 0 && <li className="px-3 py-6 text-center text-[13px] text-zinc-400">No matching commands.</li>}
          {results.map((action, i) => (
            <li key={action.id} role="option" aria-selected={i === activeIndex}>
              <button
                type="button"
                onMouseEnter={() => setActiveIndex(i)}
                onClick={() => run(action)}
                className={`flex h-10 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[13px] transition-colors ${FOCUS} ${
                  i === activeIndex ? "bg-sky-500/15 text-sky-100" : "text-zinc-300"
                }`}
              >
                <span className="min-w-0 flex-1 truncate">{action.label}</span>
                <span className="shrink-0 text-[11px] text-zinc-400">{action.group}</span>
                {i === activeIndex && <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-sky-300" aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
