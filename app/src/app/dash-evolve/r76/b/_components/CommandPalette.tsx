"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { CornerDownLeft, Search } from "lucide-react";
import { FOCUS_RING } from "../lib/focus";

export interface CommandAction {
  id: string;
  label: string;
  hint: string;
  run: () => void;
}

export function CommandPalette({
  open,
  onClose,
  actions,
  triggerRef,
}: {
  open: boolean;
  onClose: () => void;
  actions: CommandAction[];
  triggerRef: React.RefObject<HTMLElement | null>;
}) {
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose, triggerRef]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[14vh]">
      <button
        aria-label="Close command palette"
        tabIndex={-1}
        onClick={() => {
          onClose();
          triggerRef.current?.focus();
        }}
        className="absolute inset-0 cursor-default"
      />
      {/* Mounted only while `open` is true, so every open gets a genuinely
          fresh instance with fresh `useState` values below — no effect
          needed to reset query/activeIndex on open. */}
      <PaletteContents
        dialogRef={dialogRef}
        actions={actions}
        onClose={onClose}
        triggerRef={triggerRef}
      />
    </div>
  );
}

function PaletteContents({
  dialogRef,
  actions,
  onClose,
  triggerRef,
}: {
  dialogRef: React.RefObject<HTMLDivElement | null>;
  actions: CommandAction[];
  onClose: () => void;
  triggerRef: React.RefObject<HTMLElement | null>;
}) {
  const [query, setQuery] = useState("");
  const [rawActiveIndex, setRawActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter((action) => action.label.toLowerCase().includes(q));
  }, [actions, query]);

  // Clamped at render time against the current filtered-results length
  // instead of resetting `rawActiveIndex` via an effect when `query` changes.
  const activeIndex = filtered.length === 0 ? 0 : Math.min(rawActiveIndex, filtered.length - 1);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function runActive() {
    const action = filtered[activeIndex];
    if (action) {
      action.run();
      onClose();
      triggerRef.current?.focus();
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setRawActiveIndex(Math.min(activeIndex + 1, Math.max(filtered.length - 1, 0)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setRawActiveIndex(Math.max(activeIndex - 1, 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      runActive();
    } else if (event.key === "Tab") {
      // Minimal focus trap: this dialog only contains the input and the list,
      // both reachable without Tab, so keep focus on the input.
      event.preventDefault();
      inputRef.current?.focus();
    }
  }

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onKeyDown={handleKeyDown}
      className="relative z-10 w-full max-w-md rounded-xl border border-white/10 bg-zinc-900 shadow-2xl shadow-black/60"
    >
      <div className="flex items-center gap-2 border-b border-white/10 px-3.5 py-3">
        <Search className="h-4 w-4 text-zinc-400" aria-hidden="true" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setRawActiveIndex(0);
          }}
          placeholder="Jump to a view or action…"
          aria-label="Command palette search"
          className={`${FOCUS_RING} w-full bg-transparent text-sm font-normal text-zinc-100 placeholder:text-zinc-400`}
        />
      </div>
      <ul className="max-h-72 overflow-y-auto p-1.5">
        {filtered.length === 0 ? (
          <li className="px-3 py-6 text-center text-sm font-normal text-zinc-400">No matching actions.</li>
        ) : (
          filtered.map((action, index) => (
            <li key={action.id}>
              <button
                type="button"
                onMouseEnter={() => setRawActiveIndex(index)}
                onClick={runActive}
                className={`${FOCUS_RING} flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-normal motion-safe:transition-colors motion-safe:duration-150 ${
                  index === activeIndex ? "bg-violet-400/10 text-zinc-50" : "text-zinc-300"
                }`}
              >
                <span>{action.label}</span>
                <span className="flex items-center gap-1 text-xs font-normal text-zinc-400">
                  {action.hint}
                  {index === activeIndex ? <CornerDownLeft className="h-3 w-3" aria-hidden="true" /> : null}
                </span>
              </button>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
