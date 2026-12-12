"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import type { FilterToken } from "../lib/filters";

/**
 * Thin mount gate: `NewSearchModalContent` only ever mounts while `open` is true, so its `name`
 * field starts fresh (its `useState` initial value) on every open with no reset effect needed.
 */
export function NewSearchModal({
  open,
  tokens,
  onClose,
  onSave,
}: {
  open: boolean;
  tokens: FilterToken[];
  onClose: () => void;
  onSave: (name: string) => void;
}) {
  if (!open) return null;
  return <NewSearchModalContent tokens={tokens} onClose={onClose} onSave={onSave} />;
}

function NewSearchModalContent({
  tokens,
  onClose,
  onSave,
}: {
  tokens: FilterToken[];
  onClose: () => void;
  onSave: (name: string) => void;
}) {
  const [name, setName] = useState("Untitled search");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // This instance only ever mounts once, right when the dialog opens, so a plain mount effect
    // (no `open`-keyed reset) is enough to focus and preselect the name field.
    const id = window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center px-4"
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <button
        type="button"
        aria-label="Close dialog"
        onClick={onClose}
        tabIndex={-1}
        className="fixed inset-0 bg-zinc-900/40"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-search-title"
        className="relative w-full max-w-md rounded-xl border border-zinc-200 bg-white p-5 shadow-2xl motion-safe:animate-[rise_180ms_ease-out]"
      >
        <div className="flex items-start justify-between gap-2">
          <h2 id="new-search-title" className="text-base font-semibold text-zinc-900">
            Save this search
          </h2>
          <button
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
            className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <label htmlFor="new-search-name" className="mt-4 block text-xs font-medium text-zinc-600">
          Name
        </label>
        <input
          ref={inputRef}
          id="new-search-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="mt-1.5 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm font-normal text-zinc-900 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
        />

        <p className="mt-4 text-xs font-medium text-zinc-600">Current filters</p>
        {tokens.length === 0 ? (
          <p className="mt-1.5 text-sm font-normal text-zinc-500">
            No filter pills applied — this will save an unfiltered search.
          </p>
        ) : (
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {tokens.map((t) => (
              <li
                key={t.id}
                className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700"
              >
                {t.label}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3.5 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => onSave(name.trim() || "Untitled search")}
            className="rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600 focus-visible:outline-offset-2"
          >
            Save search
          </button>
        </div>
      </div>
    </div>
  );
}
