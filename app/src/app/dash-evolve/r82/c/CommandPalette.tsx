"use client";

import { Search } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { NAV_ITEMS, type ModuleId } from "./Sidebar";
import { FOCUS_RING, trapTabKey } from "./ui";

const ITEMS = NAV_ITEMS.filter((item) => item.id !== "home");

/**
 * Mounted only while open (see `NucleusApp`), so every open is a fresh instance — `query` and
 * `highlighted` start correct from `useState`'s initializer with no reset effect required. The one
 * remaining effect only runs once, on mount, to move focus; it never calls `setState`.
 */
export function CommandPalette({
  onClose,
  onNavigate,
  presetQuery,
}: {
  onClose: () => void;
  onNavigate: (id: ModuleId) => void;
  presetQuery: string;
}) {
  const [query, setQuery] = useState(presetQuery);
  const [highlighted, setHighlighted] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ITEMS;
    return ITEMS.filter((item) => item.label.toLowerCase().includes(q));
  }, [query]);

  function updateQuery(value: string) {
    setQuery(value);
    setHighlighted(0);
  }

  function selectItem(id: ModuleId) {
    onNavigate(id);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close command palette"
        onClick={onClose}
        className="absolute inset-0 bg-zinc-900/40"
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl"
        onKeyDown={(e) => {
          trapTabKey(e, dialogRef.current);
          if (e.key === "Escape") {
            onClose();
          } else if (e.key === "ArrowDown") {
            e.preventDefault();
            setHighlighted((h) => Math.min(filtered.length - 1, h + 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setHighlighted((h) => Math.max(0, h - 1));
          } else if (e.key === "Enter" && filtered[highlighted]) {
            e.preventDefault();
            selectItem(filtered[highlighted].id);
          }
        }}
      >
        <div className="flex items-center gap-2.5 border-b border-zinc-200 px-4">
          <Search
            className="h-4 w-4 shrink-0 text-zinc-400"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => updateQuery(e.target.value)}
            placeholder="Jump to a module&hellip;"
            aria-label="Search modules and commands"
            aria-controls="palette-listbox"
            aria-activedescendant={
              filtered[highlighted]
                ? `palette-opt-${filtered[highlighted].id}`
                : undefined
            }
            role="combobox"
            aria-expanded="true"
            className="h-14 w-full bg-transparent text-sm text-zinc-900 placeholder:text-zinc-500"
          />
          <kbd className="shrink-0 rounded border border-zinc-200 px-1.5 py-0.5 text-[11px] font-semibold text-zinc-500">
            Esc
          </kbd>
        </div>
        <ul
          id="palette-listbox"
          role="listbox"
          aria-label="Modules"
          className="max-h-80 overflow-y-auto p-1.5"
        >
          {filtered.length === 0 && (
            <li className="px-3 py-6 text-center text-sm text-zinc-600">
              No modules match &ldquo;{query}&rdquo;.
            </li>
          )}
          {filtered.map((item, i) => {
            const Icon = item.icon;
            const active = i === highlighted;
            return (
              <li key={item.id} role="presentation">
                <button
                  id={`palette-opt-${item.id}`}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onMouseEnter={() => setHighlighted(i)}
                  onClick={() => selectItem(item.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition-colors duration-100 ${FOCUS_RING} ${
                    active ? "bg-sky-50 text-sky-800" : "text-zinc-700"
                  }`}
                >
                  <Icon
                    className="h-4 w-4 shrink-0 text-zinc-500"
                    aria-hidden="true"
                  />
                  Go to {item.label}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
