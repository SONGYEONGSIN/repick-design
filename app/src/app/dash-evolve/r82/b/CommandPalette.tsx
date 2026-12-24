"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Search, Webhook } from "lucide-react";
import { INITIAL_ENDPOINTS, STEPS } from "./data";
import { FOCUS_RING_INSET } from "./focus";

export interface PaletteAction {
  id: string;
  label: string;
  hint: string;
  onRun: () => void;
}

export function CommandPalette({
  open,
  onClose,
  onJumpToStep,
  unlockedUpTo,
}: {
  open: boolean;
  onClose: () => void;
  onJumpToStep: (stepId: number) => void;
  unlockedUpTo: number;
}) {
  if (!open) return null;
  return <PaletteBody onClose={onClose} onJumpToStep={onJumpToStep} unlockedUpTo={unlockedUpTo} />;
}

function PaletteBody({
  onClose,
  onJumpToStep,
  unlockedUpTo,
}: {
  onClose: () => void;
  onJumpToStep: (stepId: number) => void;
  unlockedUpTo: number;
}) {
  // Mounted fresh each time the palette opens (parent only renders this when
  // `open` is true), so `query`/`activeIndex` start clean on every open
  // without needing an effect to reset them.
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const actions: PaletteAction[] = useMemo(() => {
    const stepActions = STEPS.map((s) => ({
      id: `step-${s.id}`,
      label: `Jump to step ${s.id} — ${s.title}`,
      hint: s.id <= unlockedUpTo ? "Wizard" : "Locked",
      onRun: () => onJumpToStep(s.id),
    }));
    const endpointActions = INITIAL_ENDPOINTS.map((e) => ({
      id: `ep-${e.id}`,
      label: e.name,
      hint: e.url.replace(/^https:\/\//, ""),
      onRun: () => onClose(),
    }));
    return [...stepActions, ...endpointActions];
  }, [onClose, onJumpToStep, unlockedUpTo]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter((a) => a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q));
  }, [actions, query]);

  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 0);
    return () => clearTimeout(t);
  }, []);

  function run(action: PaletteAction | undefined) {
    if (!action) return;
    action.onRun();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-zinc-950/70 px-4 pt-[14vh]" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-xl border border-white/10 bg-zinc-900 shadow-2xl"
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            onClose();
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActiveIndex((i) => Math.max(i - 1, 0));
          } else if (e.key === "Enter") {
            e.preventDefault();
            run(filtered[activeIndex]);
          }
        }}
      >
        <div className="flex items-center gap-2.5 border-b border-white/10 px-4">
          <Search aria-hidden="true" className="size-4 shrink-0 text-zinc-500" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Jump to a step or search endpoints…"
            aria-label="Command search"
            role="combobox"
            aria-expanded={true}
            aria-controls="palette-listbox"
            className={`${FOCUS_RING_INSET} h-12 w-full rounded-sm bg-transparent text-[14px] text-zinc-50 placeholder:text-zinc-500`}
          />
          <kbd className="shrink-0 rounded border border-white/15 px-1.5 py-0.5 text-[10.5px] text-zinc-400">Esc</kbd>
        </div>
        <ul id="palette-listbox" role="listbox" className="max-h-80 overflow-y-auto p-1.5">
          {filtered.length === 0 ? (
            <li className="px-3 py-6 text-center text-[13px] text-zinc-400">No matches for &ldquo;{query}&rdquo;.</li>
          ) : (
            filtered.map((a, i) => (
              <li key={a.id} role="option" aria-selected={i === activeIndex}>
                <button
                  type="button"
                  onMouseEnter={() => setActiveIndex(i)}
                  onClick={() => run(a)}
                  className={`${FOCUS_RING_INSET} flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] text-zinc-100 ${
                    i === activeIndex ? "bg-rose-500/15 text-rose-200" : "hover:bg-white/5"
                  }`}
                >
                  <Webhook aria-hidden="true" className="size-3.5 shrink-0 text-zinc-500" />
                  <span className="min-w-0 flex-1 truncate">{a.label}</span>
                  <span className="shrink-0 truncate text-[11px] text-zinc-400">{a.hint}</span>
                  <ArrowRight aria-hidden="true" className="size-3.5 shrink-0 text-zinc-600" />
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
