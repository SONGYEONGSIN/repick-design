"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, Building2 } from "lucide-react";
import { VENDORS, type Vendor } from "./data";
import { VendorStatusBadge } from "./ui";
import { useDismiss } from "./hooks";

/**
 * Mounted by the parent only while open (`{paletteOpen && <CommandPalette .../>}`), so every open
 * is a fresh mount with fresh state — no "reset state when a prop changes" effect needed. The one
 * effect below only performs an imperative focus(), never a setState call.
 */
export function CommandPalette({
  onClose,
  onSelect,
}: {
  onClose: () => void;
  onSelect: (vendor: Vendor) => void;
}) {
  const [query, setQuery] = useState("");
  const [rawIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useDismiss<HTMLDivElement>(true, onClose);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return VENDORS;
    return VENDORS.filter(
      (vendor) => vendor.name.toLowerCase().includes(q) || vendor.category.toLowerCase().includes(q)
    );
  }, [query]);

  // Derived at render time (not reset via effect): clamp whenever the filtered list shrinks.
  const activeIndex = Math.min(rawIndex, Math.max(results.length - 1, 0));

  useEffect(() => {
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, []);

  function commit(vendor: Vendor | undefined) {
    if (!vendor) return;
    onSelect(vendor);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[12vh]">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Jump to vendor"
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-zinc-900 shadow-2xl shadow-black/50"
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setActiveIndex(Math.min(activeIndex + 1, results.length - 1));
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            setActiveIndex(Math.max(activeIndex - 1, 0));
          } else if (event.key === "Enter") {
            event.preventDefault();
            commit(results[activeIndex]);
          }
        }}
      >
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            role="combobox"
            aria-expanded="true"
            aria-controls="vendor-palette-list"
            aria-activedescendant={results[activeIndex] ? `palette-option-${results[activeIndex].id}` : undefined}
            placeholder="Search vendors by name or category…"
            className="w-full rounded bg-transparent text-sm text-zinc-100 placeholder:text-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
          />
          <kbd className="shrink-0 rounded border border-white/10 px-1.5 py-0.5 text-[11px] text-zinc-400">Esc</kbd>
        </div>
        <div id="vendor-palette-list" role="listbox" aria-label="Vendors" className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-zinc-400">No vendors match &ldquo;{query}&rdquo;.</p>
          ) : (
            results.map((vendor, index) => (
              <button
                key={vendor.id}
                type="button"
                id={`palette-option-${vendor.id}`}
                role="option"
                aria-selected={index === activeIndex}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => commit(vendor)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-400 ${
                  index === activeIndex ? "bg-indigo-500/10" : "hover:bg-white/5"
                }`}
              >
                <Building2 className="h-4 w-4 shrink-0 text-zinc-400" aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-zinc-100">{vendor.name}</span>
                  <span className="block truncate text-xs text-zinc-400">{vendor.category}</span>
                </span>
                <VendorStatusBadge status={vendor.status} />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
