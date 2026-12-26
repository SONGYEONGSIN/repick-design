"use client";

import { BarChart3, Gauge, GitCompare, Search } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ScoringVariant } from "./data";
import type { ChartView } from "./score-chart";

export function CommandPalette({
  open,
  onClose,
  variants,
  onSelectVariant,
  onSelectView,
}: {
  open: boolean;
  onClose: () => void;
  variants: ScoringVariant[];
  onSelectVariant: (id: string) => void;
  onSelectView: (v: ChartView) => void;
}) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Reset the query on the way OUT (any close path below routes through this)
  // rather than setting state synchronously inside an open-triggered effect.
  const closeAndReset = useCallback(() => {
    onClose();
    setQuery("");
  }, [onClose]);

  useEffect(() => {
    if (open) {
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape" && open) closeAndReset();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, closeAndReset]);

  const variantResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? variants.filter((v) => v.label.toLowerCase().includes(q) || v.scope.toLowerCase().includes(q)) : variants;
    return list.slice(0, 6);
  }, [query, variants]);

  const viewResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    const views: { view: ChartView; label: string }[] = [
      { view: "volume", label: "Switch chart to Score volume" },
      { view: "calibration", label: "Switch chart to Calibration curve" },
    ];
    return q ? views.filter((v) => v.label.toLowerCase().includes(q)) : views;
  }, [query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-zinc-900/40 px-4 pt-[14vh]">
      <button type="button" aria-label="Close command palette" onClick={closeAndReset} className="absolute inset-0" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative w-full max-w-lg overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl shadow-zinc-900/20 motion-safe:animate-[rise_140ms_ease-out] motion-reduce:animate-none"
      >
        <div className="flex items-center gap-2.5 border-b border-zinc-200 px-4">
          <Search className="size-4 shrink-0 text-zinc-500" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={"Jump to a variant or action\u2026"}
            aria-label="Command palette search"
            className="h-12 w-full rounded-sm bg-transparent text-[14px] text-zinc-900 placeholder:text-zinc-500 focus-visible:outline-2 outline-offset-2 outline-rose-600"
          />
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {variantResults.length > 0 ? (
            <div className="mb-1">
              <p className="px-2 py-1 text-[11px] font-medium uppercase tracking-wider text-zinc-500">Variants</p>
              {variantResults.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    onSelectVariant(v.id);
                    closeAndReset();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] text-zinc-800 hover:bg-zinc-50 focus-visible:outline-2 -outline-offset-2 outline-rose-600"
                >
                  <Gauge className="size-3.5 shrink-0 text-zinc-500" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate font-[var(--font-display-mono)]">{v.label}</span>
                  <span className="shrink-0 truncate text-[11px] text-zinc-500">{v.scope}</span>
                </button>
              ))}
            </div>
          ) : null}
          {viewResults.length > 0 ? (
            <div>
              <p className="px-2 py-1 text-[11px] font-medium uppercase tracking-wider text-zinc-500">Actions</p>
              {viewResults.map((v) => (
                <button
                  key={v.view}
                  type="button"
                  onClick={() => {
                    onSelectView(v.view);
                    closeAndReset();
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] text-zinc-800 hover:bg-zinc-50 focus-visible:outline-2 -outline-offset-2 outline-rose-600"
                >
                  {v.view === "volume" ? (
                    <BarChart3 className="size-3.5 shrink-0 text-zinc-500" aria-hidden="true" />
                  ) : (
                    <GitCompare className="size-3.5 shrink-0 text-zinc-500" aria-hidden="true" />
                  )}
                  {v.label}
                </button>
              ))}
            </div>
          ) : null}
          {variantResults.length === 0 && viewResults.length === 0 ? (
            <p className="px-2.5 py-6 text-center text-[13px] text-zinc-500">No matches for &ldquo;{query}&rdquo;.</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
