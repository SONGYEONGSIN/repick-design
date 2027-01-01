"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { CornerDownLeft, Search, Wallet } from "lucide-react";
import type { Batch } from "../lib/data";
import { formatMoneyCents, netCents, STATUS_LABEL } from "../lib/data";
import { FOCUS, NUM, TEXT_AUX, cx } from "../lib/tokens";

export function CommandPalette({
  open,
  onClose,
  batches,
  onSelectBatch,
  triggerRef,
}: {
  open: boolean;
  onClose: () => void;
  batches: Batch[];
  onSelectBatch: (batch: Batch) => void;
  triggerRef?: RefObject<HTMLButtonElement | null>;
}) {
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pool = q ? batches.filter((b) => b.id.toLowerCase().includes(q) || b.seller.toLowerCase().includes(q)) : batches;
    return pool.slice(0, 8);
  }, [batches, query]);

  // Reset the query/active-index whenever the palette transitions from
  // closed to open, and clamp the active index whenever the result set
  // shrinks below it. Both adjusted during render via a state-mirror (not a
  // ref -- this repo's lint config also forbids reading/writing ref.current
  // during render) and not inside an effect, per React's own "adjust state
  // during render" guidance -- the focus-timeout wiring below stays in an
  // effect since it's a genuine external-system sync (DOM focus).
  const [prevOpen, setPrevOpen] = useState(open);
  if (prevOpen !== open) {
    setPrevOpen(open);
    if (open) {
      if (query !== "") setQuery("");
      if (activeIndex !== 0) setActiveIndex(0);
    }
  }

  const [prevResultsLen, setPrevResultsLen] = useState(results.length);
  if (prevResultsLen !== results.length) {
    setPrevResultsLen(results.length);
    if (activeIndex >= results.length && activeIndex !== 0) setActiveIndex(0);
  }

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 0);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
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
        const picked = results[activeIndex];
        if (picked) {
          onSelectBatch(picked);
          onClose();
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, results, activeIndex, onSelectBatch, onClose]);

  useEffect(() => {
    if (open || !triggerRef?.current) return;
    triggerRef.current.focus();
  }, [open, triggerRef]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[14vh]">
      <button type="button" tabIndex={-1} aria-label="Close command palette" onClick={onClose} className="fixed inset-0 bg-zinc-900/40" />
      <div role="dialog" aria-modal="true" aria-label="Command palette" className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl">
        <div className="flex items-center gap-2.5 border-b border-zinc-200 px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-zinc-500" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a batch or seller…"
            aria-label="Jump to a batch or seller"
            aria-controls="palette-listbox"
            aria-activedescendant={results[activeIndex] ? `palette-option-${results[activeIndex].id}` : undefined}
            role="combobox"
            aria-expanded="true"
            className={cx("min-w-0 flex-1 rounded-md bg-transparent text-sm font-normal text-zinc-900 placeholder:text-zinc-500", FOCUS)}
          />
          <kbd className={cx("hidden shrink-0 rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 text-[11px] font-medium sm:inline", TEXT_AUX)}>Esc</kbd>
        </div>
        <div id="palette-listbox" role="listbox" aria-label="Matching batches" className="max-h-80 overflow-y-auto p-1.5">
          {results.length === 0 ? (
            <p className={cx("px-3 py-6 text-center text-sm font-normal", TEXT_AUX)}>No batches match &ldquo;{query}&rdquo;.</p>
          ) : (
            results.map((b, i) => {
              const active = i === activeIndex;
              const net = netCents(b);
              return (
                <button
                  key={b.id}
                  id={`palette-option-${b.id}`}
                  role="option"
                  aria-selected={active}
                  type="button"
                  onMouseEnter={() => setActiveIndex(i)}
                  onClick={() => {
                    onSelectBatch(b);
                    onClose();
                  }}
                  className={cx("flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left", active ? "bg-indigo-50" : "hover:bg-zinc-50")}
                >
                  <span className={cx("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", active ? "bg-indigo-100 text-indigo-700" : "bg-zinc-100 text-zinc-500")}>
                    <Wallet className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className={cx("truncate text-sm font-medium", "text-zinc-900")}>{b.seller}</span>
                      <span className={cx("shrink-0 font-mono text-[11px]", NUM, TEXT_AUX)}>{b.id}</span>
                    </span>
                    <span className={cx("mt-0.5 block text-xs font-normal", TEXT_AUX)}>
                      {STATUS_LABEL[b.status]} · Net {formatMoneyCents(net)}
                    </span>
                  </span>
                  {active && <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-indigo-600" aria-hidden="true" />}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
