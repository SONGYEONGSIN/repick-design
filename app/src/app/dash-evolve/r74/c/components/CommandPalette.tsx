'use client';

import { ArrowUpDown, Check, CornerDownLeft, FlaskConical, Search } from "lucide-react";
import { useState } from "react";
import type { ExperimentData } from "../lib/data";

type Props = {
  open: boolean;
  onClose: () => void;
  experiments: ExperimentData[];
  activeId: string;
  onSelect: (id: string) => void;
};

export default function CommandPalette({ open, onClose, experiments, activeId, onSelect }: Props) {
  const [query, setQuery] = useState("");
  const [highlighted, setHighlighted] = useState(0);

  if (!open) return null;

  const filtered = experiments.filter((e) => e.meta.name.toLowerCase().includes(query.toLowerCase()));

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlighted((i) => Math.min(i + 1, Math.max(filtered.length - 1, 0)));
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlighted((i) => Math.max(i - 1, 0));
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const exp = filtered[highlighted];
      if (exp) {
        onSelect(exp.meta.id);
        onClose();
      }
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-900/40 px-4 pt-[14vh]"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Jump to experiment"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        className="w-full max-w-md overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-lg"
      >
        <div className="flex items-center gap-2 border-b border-zinc-200 px-3 py-2.5">
          <Search className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden="true" />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setHighlighted(0);
            }}
            placeholder="Jump to an experiment…"
            aria-label="Search experiments"
            className="w-full rounded-md bg-transparent text-sm font-normal text-zinc-900 placeholder:text-zinc-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          />
          <kbd className="shrink-0 rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[10px] font-medium text-zinc-600">
            Esc
          </kbd>
        </div>

        <ul role="listbox" aria-label="Experiments" className="max-h-72 overflow-y-auto p-1.5">
          {filtered.length === 0 && (
            <li className="px-3 py-6 text-center text-sm font-normal text-zinc-500">
              No experiments match &ldquo;{query}&rdquo;.
            </li>
          )}
          {filtered.map((exp, i) => (
            <li key={exp.meta.id} role="option" aria-selected={exp.meta.id === activeId}>
              <button
                type="button"
                onClick={() => {
                  onSelect(exp.meta.id);
                  onClose();
                }}
                onMouseEnter={() => setHighlighted(i)}
                className={`flex w-full items-start gap-2.5 rounded-lg px-3 py-2 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-indigo-600 ${
                  i === highlighted ? "bg-indigo-50" : ""
                }`}
              >
                <FlaskConical
                  className={`mt-0.5 h-4 w-4 shrink-0 ${exp.meta.id === activeId ? "text-indigo-600" : "text-zinc-500"}`}
                  aria-hidden="true"
                />
                <span className="flex min-w-0 flex-col">
                  <span className="block w-full truncate text-sm font-bold text-zinc-900">{exp.meta.name}</span>
                  <span className="block w-full truncate text-xs font-normal text-zinc-600">
                    {exp.meta.owner} · Day {exp.meta.runningDays}
                  </span>
                </span>
                {exp.meta.id === activeId && <Check className="ml-auto h-4 w-4 shrink-0 text-indigo-600" aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3 border-t border-zinc-200 px-3 py-2 text-xs font-normal text-zinc-600">
          <span className="flex items-center gap-1">
            <CornerDownLeft className="h-3 w-3" aria-hidden="true" /> Select
          </span>
          <span className="flex items-center gap-1">
            <ArrowUpDown className="h-3 w-3" aria-hidden="true" /> Navigate
          </span>
        </div>
      </div>
    </div>
  );
}
