"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { SKUS, STATUS_LABEL, status, units, available } from "./data";
import { StatusBadge } from "./ui";
import { FOCUS_RING, FOCUS_RING_INSET } from "./focus";

export default function CommandPalette({ onClose, onSelect }: { onClose: () => void; onSelect: (skuId: string) => void }) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const q = query.trim().toLowerCase();
  const results = SKUS.filter((s) => !q || `${s.code} ${s.name} ${s.category}`.toLowerCase().includes(q)).slice(0, 8);

  function handleQueryChange(value: string) {
    setQuery(value);
    setActiveIndex(0);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") {
      onClose();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, Math.max(results.length - 1, 0)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const hit = results[activeIndex];
      if (hit) onSelect(hit.id);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-950/70 px-4 pt-[12vh]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={handleKeyDown}
    >
      <div role="dialog" aria-modal="true" aria-label="Jump to a SKU" className="w-full max-w-lg overflow-hidden rounded-xl border border-white/10 bg-zinc-900 shadow-2xl">
        <div className="flex items-center gap-2 border-b border-white/10 px-4">
          <Search aria-hidden="true" className="size-4 shrink-0 text-zinc-500" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => handleQueryChange(e.target.value)}
            placeholder="Jump to a SKU by name or code..."
            aria-label="Jump to a SKU by name or code"
            className={`${FOCUS_RING_INSET} h-12 min-w-0 flex-1 rounded-sm bg-transparent text-sm font-normal text-zinc-100 placeholder:text-zinc-400`}
          />
          <button type="button" aria-label="Close command palette" onClick={onClose} className={`flex size-8 shrink-0 items-center justify-center rounded-md text-zinc-400 hover:bg-white/10 ${FOCUS_RING}`}>
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>
        <ul role="listbox" aria-label="Matching SKUs" className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 && (
            <li role="presentation" className="px-3 py-6 text-center text-sm font-normal text-zinc-400">
              No SKUs match &quot;{query}&quot;.
            </li>
          )}
          {results.map((s, i) => {
            const stockStatus = status(s);
            return (
              <li key={s.id} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={i === activeIndex}
                  onMouseEnter={() => setActiveIndex(i)}
                  onClick={() => onSelect(s.id)}
                  className={`${FOCUS_RING_INSET} flex w-full min-w-0 items-center gap-3 rounded-lg px-3 py-2.5 text-left ${
                    i === activeIndex ? "bg-rose-400/15" : "hover:bg-white/5"
                  }`}
                >
                  <span className="whitespace-nowrap text-xs font-normal tabular-nums text-zinc-400">{s.code}</span>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-zinc-100">{s.name}</span>
                  <StatusBadge stockStatus={stockStatus} label={STATUS_LABEL[stockStatus]} />
                  <span className="whitespace-nowrap text-xs font-normal tabular-nums text-zinc-400">{units(available(s))}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
